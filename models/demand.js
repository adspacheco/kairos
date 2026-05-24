import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

const VALID_STATUSES = [
  "draft",
  "open",
  "matched",
  "completed",
  "cancelled",
  "expired",
];

/**
 * @typedef {object} Demand
 * @property {string} id - UUID da demanda.
 * @property {string} app_id - UUID do app (mercado).
 * @property {string} user_id - UUID do usuário que criou.
 * @property {object} data - Dados da demanda (validado contra app.demand_schema).
 * @property {string} status - draft, open, matched, completed, cancelled, expired.
 * @property {object} metadata - Dados extras.
 * @property {Date} expires_at - Data de expiração.
 * @property {Date} created_at
 * @property {Date} updated_at
 */

/**
 * Busca uma demanda pelo ID.
 *
 * @param {string} id - UUID da demanda.
 * @returns {Promise<Demand>}
 * @throws {NotFoundError}
 */
async function findOneById(id) {
  const results = await database.query({
    text: `
      SELECT *
      FROM demands
      WHERE id = $1
      LIMIT 1
      ;`,
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "A demanda informada não foi encontrada.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Lista demandas com filtros opcionais.
 *
 * @param {object} [filters]
 * @param {string} [filters.app_id] - Filtrar por app.
 * @param {string} [filters.user_id] - Filtrar por usuário.
 * @param {string} [filters.status] - Filtrar por status.
 * @returns {Promise<Demand[]>}
 */
async function findAll(filters = {}) {
  const conditions = [];
  const values = [];
  let paramIndex = 1;

  if (filters.app_id) {
    conditions.push(`app_id = $${paramIndex++}`);
    values.push(filters.app_id);
  }

  if (filters.user_id) {
    conditions.push(`user_id = $${paramIndex++}`);
    values.push(filters.user_id);
  }

  if (filters.status) {
    conditions.push(`status = $${paramIndex++}`);
    values.push(filters.status);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const results = await database.query({
    text: `
      SELECT *
      FROM demands
      ${whereClause}
      ORDER BY created_at DESC
      ;`,
    values,
  });

  return results.rows;
}

/**
 * Cria uma nova demanda.
 *
 * @param {object} demandInput
 * @param {string} demandInput.app_id
 * @param {string} demandInput.user_id
 * @param {object} demandInput.data
 * @param {string} [demandInput.status]
 * @param {object} [demandInput.metadata]
 * @param {string} [demandInput.expires_at]
 * @returns {Promise<Demand>}
 */
async function create(demandInput) {
  const status = demandInput.status || "draft";
  validateStatus(status);

  const results = await database.query({
    text: `
      INSERT INTO demands (app_id, user_id, data, status, metadata, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
      ;`,
    values: [
      demandInput.app_id,
      demandInput.user_id,
      JSON.stringify(demandInput.data),
      status,
      JSON.stringify(demandInput.metadata || {}),
      demandInput.expires_at || null,
    ],
  });

  return results.rows[0];
}

/**
 * Atualiza uma demanda existente.
 *
 * @param {string} id - UUID da demanda.
 * @param {object} demandInput - Campos a atualizar.
 * @returns {Promise<Demand>}
 * @throws {NotFoundError}
 */
async function update(id, demandInput) {
  const currentDemand = await findOneById(id);

  if ("status" in demandInput) {
    validateStatus(demandInput.status);
  }

  const demandWithNewValues = { ...currentDemand, ...demandInput };

  const results = await database.query({
    text: `
      UPDATE demands
      SET
        data = $2,
        status = $3,
        metadata = $4,
        expires_at = $5,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
      ;`,
    values: [
      id,
      JSON.stringify(demandWithNewValues.data),
      demandWithNewValues.status,
      JSON.stringify(demandWithNewValues.metadata),
      demandWithNewValues.expires_at,
    ],
  });

  return results.rows[0];
}

/**
 * Remove uma demanda.
 *
 * @param {string} id - UUID da demanda.
 * @returns {Promise<void>}
 * @throws {NotFoundError}
 */
async function remove(id) {
  await findOneById(id);

  await database.query({
    text: `DELETE FROM demands WHERE id = $1`,
    values: [id],
  });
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

const demand = {
  findOneById,
  findAll,
  create,
  update,
  remove,
  VALID_STATUSES,
};

export default demand;
