import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/errors.js";
import match from "./match.js";

const VALID_STATUSES = [
  "pending_funding",
  "funded",
  "in_progress",
  "delivered",
  "completed",
  "disputed",
  "cancelled",
];

const VALID_ESCROW_STATUSES = ["pending", "funded", "released", "refunded"];

const STATUS_TRANSITIONS = {
  pending_funding: ["funded", "cancelled"],
  funded: ["in_progress", "cancelled"],
  in_progress: ["delivered", "disputed"],
  delivered: ["completed", "disputed"],
  completed: [],
  disputed: ["completed", "cancelled"],
  cancelled: [],
};

/**
 * @typedef {object} Contract
 * @property {string} id
 * @property {string} match_id
 * @property {string} offer_user_id
 * @property {string} demand_user_id
 * @property {string} status - pending_funding, funded, in_progress, delivered, completed, disputed, cancelled
 * @property {string} escrow_status - pending, funded, released, refunded
 * @property {object} terms
 * @property {object} metadata
 * @property {Date} funded_at
 * @property {Date} delivered_at
 * @property {Date} completed_at
 * @property {Date} created_at
 * @property {Date} updated_at
 */

/**
 * Busca um contrato pelo ID.
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 * @throws {NotFoundError}
 */
async function findOneById(id) {
  const results = await database.query({
    text: `SELECT * FROM contracts WHERE id = $1 LIMIT 1`,
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O contrato informado não foi encontrado.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Lista contratos com filtros.
 *
 * @param {object} [filters]
 * @param {string} [filters.match_id]
 * @param {string} [filters.offer_user_id]
 * @param {string} [filters.demand_user_id]
 * @param {string} [filters.user_id] - busca em offer_user_id OU demand_user_id
 * @param {string} [filters.status]
 * @param {string} [filters.escrow_status]
 * @returns {Promise<Contract[]>}
 */
async function findAll(filters = {}) {
  const conditions = [];
  const values = [];
  let paramIndex = 1;

  if (filters.match_id) {
    conditions.push(`match_id = $${paramIndex++}`);
    values.push(filters.match_id);
  }

  if (filters.offer_user_id) {
    conditions.push(`offer_user_id = $${paramIndex++}`);
    values.push(filters.offer_user_id);
  }

  if (filters.demand_user_id) {
    conditions.push(`demand_user_id = $${paramIndex++}`);
    values.push(filters.demand_user_id);
  }

  if (filters.user_id) {
    conditions.push(
      `(offer_user_id = $${paramIndex} OR demand_user_id = $${paramIndex++})`,
    );
    values.push(filters.user_id);
  }

  if (filters.status) {
    conditions.push(`status = $${paramIndex++}`);
    values.push(filters.status);
  }

  if (filters.escrow_status) {
    conditions.push(`escrow_status = $${paramIndex++}`);
    values.push(filters.escrow_status);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const results = await database.query({
    text: `
      SELECT *
      FROM contracts
      ${whereClause}
      ORDER BY created_at DESC
    `,
    values,
  });

  return results.rows;
}

/**
 * Cria um contrato a partir de um match aceito.
 *
 * @param {object} contractInput
 * @param {string} contractInput.match_id
 * @param {object} [contractInput.terms]
 * @param {object} [contractInput.metadata]
 * @returns {Promise<Contract>}
 */
async function createFromMatch(contractInput) {
  const matchData = await match.findOneById(contractInput.match_id);

  if (matchData.status !== "accepted") {
    throw new ValidationError({
      message: "Só é possível criar contrato de um match aceito.",
      action: "Aceite o match antes de criar o contrato.",
    });
  }

  const existingContract = await findAll({ match_id: contractInput.match_id });
  if (existingContract.length > 0) {
    throw new ValidationError({
      message: "Já existe um contrato para este match.",
      action: "Use o contrato existente.",
    });
  }

  const offerQuery = await database.query({
    text: `SELECT user_id FROM offers WHERE id = $1`,
    values: [matchData.offer_id],
  });

  const demandQuery = await database.query({
    text: `SELECT user_id FROM demands WHERE id = $1`,
    values: [matchData.demand_id],
  });

  const offerUserId = offerQuery.rows[0]?.user_id;
  const demandUserId = demandQuery.rows[0]?.user_id;

  if (!offerUserId || !demandUserId) {
    throw new ValidationError({
      message: "Não foi possível identificar os usuários do contrato.",
      action: "Verifique se a oferta e demanda existem.",
    });
  }

  const terms = contractInput.terms || matchData.terms || {};

  const results = await database.query({
    text: `
      INSERT INTO contracts (match_id, offer_user_id, demand_user_id, terms, metadata)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    values: [
      contractInput.match_id,
      offerUserId,
      demandUserId,
      JSON.stringify(terms),
      JSON.stringify(contractInput.metadata || {}),
    ],
  });

  return results.rows[0];
}

/**
 * Atualiza um contrato.
 *
 * @param {string} id
 * @param {object} contractInput
 * @param {string} [contractInput.status]
 * @param {object} [contractInput.terms]
 * @param {object} [contractInput.metadata]
 * @returns {Promise<Contract>}
 */
async function update(id, contractInput) {
  const currentContract = await findOneById(id);

  if ("status" in contractInput) {
    validateStatusTransition(currentContract.status, contractInput.status);
  }

  const contractWithNewValues = { ...currentContract, ...contractInput };

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = $2,
        escrow_status = $3,
        terms = $4,
        metadata = $5,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [
      id,
      contractWithNewValues.status,
      contractWithNewValues.escrow_status,
      JSON.stringify(contractWithNewValues.terms),
      JSON.stringify(contractWithNewValues.metadata),
    ],
  });

  return results.rows[0];
}

/**
 * Simula o funding do escrow.
 * Muda escrow_status para 'funded' e status para 'funded'.
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 */
async function fund(id) {
  const currentContract = await findOneById(id);

  if (currentContract.status !== "pending_funding") {
    throw new ValidationError({
      message: "Contrato não está aguardando funding.",
      action: "Verifique o status atual do contrato.",
    });
  }

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'funded',
        escrow_status = 'funded',
        funded_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });

  return results.rows[0];
}

/**
 * Inicia o trabalho no contrato.
 * Muda status para 'in_progress'.
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 */
async function start(id) {
  const currentContract = await findOneById(id);

  if (currentContract.status !== "funded") {
    throw new ValidationError({
      message: "Contrato não está fundado.",
      action: "O contrato precisa ser fundado antes de iniciar.",
    });
  }

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'in_progress',
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });

  return results.rows[0];
}

/**
 * Marca o contrato como entregue.
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 */
async function deliver(id) {
  const currentContract = await findOneById(id);

  if (currentContract.status !== "in_progress") {
    throw new ValidationError({
      message: "Contrato não está em progresso.",
      action: "O trabalho precisa estar em andamento para ser entregue.",
    });
  }

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'delivered',
        delivered_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });

  return results.rows[0];
}

/**
 * Completa o contrato e libera o escrow.
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 */
async function complete(id) {
  const currentContract = await findOneById(id);

  if (currentContract.status !== "delivered") {
    throw new ValidationError({
      message: "Contrato não foi entregue.",
      action: "O trabalho precisa ser entregue antes de ser completado.",
    });
  }

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'completed',
        escrow_status = 'released',
        completed_at = timezone('utc', now()),
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id],
  });

  return results.rows[0];
}

/**
 * Abre uma disputa no contrato.
 *
 * @param {string} id
 * @param {object} [disputeData]
 * @param {string} [disputeData.reason]
 * @returns {Promise<Contract>}
 */
async function dispute(id, disputeData = {}) {
  const currentContract = await findOneById(id);

  if (!["in_progress", "delivered"].includes(currentContract.status)) {
    throw new ValidationError({
      message: "Não é possível abrir disputa neste momento.",
      action: "Disputas só podem ser abertas durante ou após a entrega.",
    });
  }

  const metadata = {
    ...currentContract.metadata,
    dispute: {
      reason: disputeData.reason || "Não especificado",
      opened_at: new Date().toISOString(),
    },
  };

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'disputed',
        metadata = $2,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id, JSON.stringify(metadata)],
  });

  return results.rows[0];
}

/**
 * Cancela o contrato e reembolsa o escrow (se aplicável).
 *
 * @param {string} id
 * @returns {Promise<Contract>}
 */
async function cancel(id) {
  const currentContract = await findOneById(id);

  if (["completed", "cancelled"].includes(currentContract.status)) {
    throw new ValidationError({
      message: "Contrato não pode ser cancelado.",
      action: "Contratos completados ou já cancelados não podem ser alterados.",
    });
  }

  const newEscrowStatus =
    currentContract.escrow_status === "funded" ? "refunded" : "pending";

  const results = await database.query({
    text: `
      UPDATE contracts
      SET
        status = 'cancelled',
        escrow_status = $2,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [id, newEscrowStatus],
  });

  return results.rows[0];
}

/**
 * @private
 */
function validateStatus(status) {
  if (!VALID_STATUSES.includes(status)) {
    throw new ValidationError({
      message: `Status inválido: ${status}`,
      action: `Use um dos status válidos: ${VALID_STATUSES.join(", ")}`,
    });
  }
}

/**
 * @private
 */
function validateStatusTransition(currentStatus, newStatus) {
  validateStatus(newStatus);

  const allowedTransitions = STATUS_TRANSITIONS[currentStatus] || [];
  if (!allowedTransitions.includes(newStatus)) {
    throw new ValidationError({
      message: `Transição de status inválida: ${currentStatus} -> ${newStatus}`,
      action: `Transições permitidas de '${currentStatus}': ${allowedTransitions.join(", ") || "nenhuma"}`,
    });
  }
}

const contract = {
  findOneById,
  findAll,
  createFromMatch,
  update,
  fund,
  start,
  deliver,
  complete,
  dispute,
  cancel,
  VALID_STATUSES,
  VALID_ESCROW_STATUSES,
};

export default contract;
