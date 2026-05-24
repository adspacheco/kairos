import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/errors.js";

const VALID_STATUSES = ["draft", "active", "matched", "completed", "cancelled"];

/**
 * @typedef {object} Offer
 * @property {string} id - UUID da oferta.
 * @property {string} app_id - UUID do app (mercado).
 * @property {string} user_id - UUID do usuário que criou.
 * @property {object} data - Dados da oferta (validado contra app.offer_schema).
 * @property {string} status - draft, active, matched, completed, cancelled.
 * @property {object} metadata - Dados extras.
 * @property {Date} created_at
 * @property {Date} updated_at
 */

/**
 * Busca uma oferta pelo ID.
 *
 * @param {string} id - UUID da oferta.
 * @returns {Promise<Offer>}
 * @throws {NotFoundError}
 */
async function findOneById(id) {
  const results = await database.query({
    text: `
      SELECT *
      FROM offers
      WHERE id = $1
      LIMIT 1
      ;`,
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "A oferta informada não foi encontrada.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Lista ofertas com filtros opcionais.
 *
 * @param {object} [filters]
 * @param {string} [filters.app_id] - Filtrar por app.
 * @param {string} [filters.user_id] - Filtrar por usuário.
 * @param {string} [filters.status] - Filtrar por status.
 * @returns {Promise<Offer[]>}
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
      FROM offers
      ${whereClause}
      ORDER BY created_at DESC
      ;`,
    values,
  });

  return results.rows;
}

/**
 * Cria uma nova oferta.
 *
 * @param {object} offerInput
 * @param {string} offerInput.app_id
 * @param {string} offerInput.user_id
 * @param {object} offerInput.data
 * @param {string} [offerInput.status]
 * @param {object} [offerInput.metadata]
 * @returns {Promise<Offer>}
 */
async function create(offerInput) {
  const status = offerInput.status || "draft";
  validateStatus(status);

  const results = await database.query({
    text: `
      INSERT INTO offers (app_id, user_id, data, status, metadata)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
      ;`,
    values: [
      offerInput.app_id,
      offerInput.user_id,
      JSON.stringify(offerInput.data),
      status,
      JSON.stringify(offerInput.metadata || {}),
    ],
  });

  return results.rows[0];
}

/**
 * Atualiza uma oferta existente.
 *
 * @param {string} id - UUID da oferta.
 * @param {object} offerInput - Campos a atualizar.
 * @returns {Promise<Offer>}
 * @throws {NotFoundError}
 */
async function update(id, offerInput) {
  const currentOffer = await findOneById(id);

  if ("status" in offerInput) {
    validateStatus(offerInput.status);
  }

  const offerWithNewValues = { ...currentOffer, ...offerInput };

  const results = await database.query({
    text: `
      UPDATE offers
      SET
        data = $2,
        status = $3,
        metadata = $4,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
      ;`,
    values: [
      id,
      JSON.stringify(offerWithNewValues.data),
      offerWithNewValues.status,
      JSON.stringify(offerWithNewValues.metadata),
    ],
  });

  return results.rows[0];
}

/**
 * Remove uma oferta.
 *
 * @param {string} id - UUID da oferta.
 * @returns {Promise<void>}
 * @throws {NotFoundError}
 */
async function remove(id) {
  await findOneById(id);

  await database.query({
    text: `DELETE FROM offers WHERE id = $1`,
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

const offer = {
  findOneById,
  findAll,
  create,
  update,
  remove,
  VALID_STATUSES,
};

export default offer;
