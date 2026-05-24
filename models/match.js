import database from "infra/database.js";
import { NotFoundError, ValidationError } from "infra/errors.js";
import app from "./app.js";
import offer from "./offer.js";
import demand from "./demand.js";

const VALID_STATUSES = ["pending", "accepted", "rejected", "cancelled"];

/**
 * @typedef {object} Match
 * @property {string} id
 * @property {string} offer_id
 * @property {string} demand_id
 * @property {string} proposer_id
 * @property {string} status - pending, accepted, rejected, cancelled
 * @property {number} score - compatibility score
 * @property {string} [message]
 * @property {object} terms - { value, deadline, etc. }
 * @property {object} metadata
 * @property {Date} created_at
 * @property {Date} updated_at
 */

/**
 * Busca um match pelo ID.
 *
 * @param {string} id
 * @returns {Promise<Match>}
 * @throws {NotFoundError}
 */
async function findOneById(id) {
  const results = await database.query({
    text: `SELECT * FROM matches WHERE id = $1 LIMIT 1`,
    values: [id],
  });

  if (results.rowCount === 0) {
    throw new NotFoundError({
      message: "O match informado não foi encontrado.",
      action: "Verifique se o id está correto.",
    });
  }

  return results.rows[0];
}

/**
 * Lista matches com filtros.
 *
 * @param {object} [filters]
 * @param {string} [filters.offer_id]
 * @param {string} [filters.demand_id]
 * @param {string} [filters.proposer_id]
 * @param {string} [filters.status]
 * @returns {Promise<Match[]>}
 */
async function findAll(filters = {}) {
  const conditions = [];
  const values = [];
  let paramIndex = 1;

  if (filters.offer_id) {
    conditions.push(`offer_id = $${paramIndex++}`);
    values.push(filters.offer_id);
  }

  if (filters.demand_id) {
    conditions.push(`demand_id = $${paramIndex++}`);
    values.push(filters.demand_id);
  }

  if (filters.proposer_id) {
    conditions.push(`proposer_id = $${paramIndex++}`);
    values.push(filters.proposer_id);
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
      FROM matches
      ${whereClause}
      ORDER BY score DESC, created_at DESC
    `,
    values,
  });

  return results.rows;
}

/**
 * Busca ofertas compatíveis com uma demanda.
 * Calcula score baseado nas matching_rules do app.
 *
 * @param {string} demandId
 * @returns {Promise<Array<{offer: object, score: number}>>}
 */
async function findCompatibleOffers(demandId) {
  const demandData = await demand.findOneById(demandId);
  const appData = await app.findOneById(demandData.app_id);

  const offers = await offer.findAll({
    app_id: demandData.app_id,
    status: "active",
  });

  const results = [];

  for (const offerData of offers) {
    const score = calculateScore(
      offerData.data,
      demandData.data,
      appData.matching_rules || [],
    );

    if (score > 0) {
      results.push({ offer: offerData, score });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

/**
 * Busca demandas compatíveis com uma oferta.
 *
 * @param {string} offerId
 * @returns {Promise<Array<{demand: object, score: number}>>}
 */
async function findCompatibleDemands(offerId) {
  const offerData = await offer.findOneById(offerId);
  const appData = await app.findOneById(offerData.app_id);

  const demands = await demand.findAll({
    app_id: offerData.app_id,
    status: "open",
  });

  const results = [];

  for (const demandData of demands) {
    const score = calculateScore(
      offerData.data,
      demandData.data,
      appData.matching_rules || [],
    );

    if (score > 0) {
      results.push({ demand: demandData, score });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

/**
 * Cria um novo match (proposta).
 *
 * @param {object} matchInput
 * @param {string} matchInput.offer_id
 * @param {string} matchInput.demand_id
 * @param {string} matchInput.proposer_id
 * @param {string} [matchInput.message]
 * @param {object} [matchInput.terms]
 * @returns {Promise<Match>}
 */
async function create(matchInput) {
  const offerData = await offer.findOneById(matchInput.offer_id);
  const demandData = await demand.findOneById(matchInput.demand_id);

  if (offerData.app_id !== demandData.app_id) {
    throw new ValidationError({
      message: "Oferta e demanda precisam ser do mesmo app.",
      action: "Verifique se os IDs estão corretos.",
    });
  }

  const appData = await app.findOneById(offerData.app_id);
  const score = calculateScore(
    offerData.data,
    demandData.data,
    appData.matching_rules || [],
  );

  const results = await database.query({
    text: `
      INSERT INTO matches (offer_id, demand_id, proposer_id, score, message, terms, metadata)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `,
    values: [
      matchInput.offer_id,
      matchInput.demand_id,
      matchInput.proposer_id,
      score,
      matchInput.message || null,
      JSON.stringify(matchInput.terms || {}),
      JSON.stringify(matchInput.metadata || {}),
    ],
  });

  return results.rows[0];
}

/**
 * Atualiza um match (aceitar/rejeitar).
 *
 * @param {string} id
 * @param {object} matchInput
 * @param {string} [matchInput.status]
 * @param {object} [matchInput.terms]
 * @returns {Promise<Match>}
 */
async function update(id, matchInput) {
  const currentMatch = await findOneById(id);

  if ("status" in matchInput) {
    validateStatus(matchInput.status);
  }

  const matchWithNewValues = { ...currentMatch, ...matchInput };

  const results = await database.query({
    text: `
      UPDATE matches
      SET
        status = $2,
        terms = $3,
        metadata = $4,
        updated_at = timezone('utc', now())
      WHERE id = $1
      RETURNING *
    `,
    values: [
      id,
      matchWithNewValues.status,
      JSON.stringify(matchWithNewValues.terms),
      JSON.stringify(matchWithNewValues.metadata),
    ],
  });

  return results.rows[0];
}

/**
 * Calcula score de compatibilidade entre oferta e demanda.
 *
 * @param {object} offerData
 * @param {object} demandData
 * @param {Array} matchingRules
 * @returns {number}
 */
function calculateScore(offerData, demandData, matchingRules) {
  let totalScore = 0;

  for (const rule of matchingRules) {
    const offerValue = getNestedValue(offerData, rule.offer_field);
    const demandValue = getNestedValue(demandData, rule.demand_field);

    if (offerValue === undefined || demandValue === undefined) {
      continue;
    }

    const matches = evaluateRule(offerValue, demandValue, rule.operation);
    if (matches) {
      totalScore += rule.weight || 1;
    }
  }

  return totalScore;
}

/**
 * Avalia uma regra de matching.
 *
 * @param {any} offerValue
 * @param {any} demandValue
 * @param {string} operation
 * @returns {boolean}
 */
function evaluateRule(offerValue, demandValue, operation) {
  switch (operation) {
    case "equals":
      return offerValue === demandValue;

    case "less_than":
      return offerValue < demandValue;

    case "less_than_or_equal":
      return offerValue <= demandValue;

    case "greater_than":
      return offerValue > demandValue;

    case "greater_than_or_equal":
      return offerValue >= demandValue;

    case "array_intersects":
      if (!Array.isArray(offerValue) || !Array.isArray(demandValue)) {
        return false;
      }
      return offerValue.some((item) => demandValue.includes(item));

    case "array_contains":
      if (!Array.isArray(offerValue)) {
        return false;
      }
      return offerValue.includes(demandValue);

    case "array_contains_all":
      if (!Array.isArray(offerValue) || !Array.isArray(demandValue)) {
        return false;
      }
      return demandValue.every((item) => offerValue.includes(item));

    case "contains":
      if (typeof offerValue !== "string" || typeof demandValue !== "string") {
        return false;
      }
      return offerValue.toLowerCase().includes(demandValue.toLowerCase());

    default:
      return false;
  }
}

/**
 * Obtém valor aninhado de um objeto.
 *
 * @param {object} obj
 * @param {string} path - ex: "skills" ou "address.city"
 * @returns {any}
 */
function getNestedValue(obj, path) {
  return path.split(".").reduce((current, key) => current?.[key], obj);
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

const match = {
  findOneById,
  findAll,
  findCompatibleOffers,
  findCompatibleDemands,
  create,
  update,
  calculateScore,
  VALID_STATUSES,
};

export default match;
