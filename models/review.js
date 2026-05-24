import database from "infra/database.js";
import { ValidationError } from "infra/errors.js";
import contract from "./contract.js";

/**
 * @typedef {object} Review
 * @property {string} id
 * @property {string} contract_id
 * @property {string} reviewer_id
 * @property {string} reviewee_id
 * @property {number} rating - 1 a 5
 * @property {string} [comment]
 * @property {Date} created_at
 */

/**
 * Cria uma review para um contrato.
 *
 * @param {object} reviewInput
 * @param {string} reviewInput.contract_id
 * @param {string} reviewInput.reviewer_id
 * @param {number} reviewInput.rating - 1 a 5
 * @param {string} [reviewInput.comment]
 * @returns {Promise<Review>}
 */
async function create(reviewInput) {
  const contractData = await contract.findOneById(reviewInput.contract_id);

  if (contractData.status !== "completed") {
    throw new ValidationError({
      message: "Só é possível avaliar contratos completados.",
      action: "Aguarde a conclusão do contrato para avaliar.",
    });
  }

  const reviewerId = reviewInput.reviewer_id;
  const isOfferUser = contractData.offer_user_id === reviewerId;
  const isDemandUser = contractData.demand_user_id === reviewerId;

  if (!isOfferUser && !isDemandUser) {
    throw new ValidationError({
      message: "Você não participa deste contrato.",
      action: "Verifique se você é parte deste contrato.",
    });
  }

  // Quem o reviewer está avaliando (a outra parte)
  const revieweeId = isOfferUser
    ? contractData.demand_user_id
    : contractData.offer_user_id;

  // Verifica se já existe review deste reviewer para este contrato
  const existingReview = await findByContractAndReviewer(
    reviewInput.contract_id,
    reviewerId,
  );

  if (existingReview) {
    throw new ValidationError({
      message: "Você já avaliou este contrato.",
      action: "Cada participante só pode fazer uma avaliação por contrato.",
    });
  }

  validateRating(reviewInput.rating);

  const results = await database.query({
    text: `
      INSERT INTO reviews (contract_id, reviewer_id, reviewee_id, rating, comment)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `,
    values: [
      reviewInput.contract_id,
      reviewerId,
      revieweeId,
      reviewInput.rating,
      reviewInput.comment || null,
    ],
  });

  const newReview = results.rows[0];

  // Atualiza a reputação do usuário avaliado
  await updateUserReputation(revieweeId);

  return newReview;
}

/**
 * Busca review por contrato e reviewer.
 *
 * @param {string} contractId
 * @param {string} reviewerId
 * @returns {Promise<Review|null>}
 */
async function findByContractAndReviewer(contractId, reviewerId) {
  const results = await database.query({
    text: `
      SELECT * FROM reviews
      WHERE contract_id = $1 AND reviewer_id = $2
      LIMIT 1
    `,
    values: [contractId, reviewerId],
  });

  return results.rows[0] || null;
}

/**
 * Lista reviews de um contrato.
 *
 * @param {string} contractId
 * @returns {Promise<Review[]>}
 */
async function findByContractId(contractId) {
  const results = await database.query({
    text: `
      SELECT r.*, u.username as reviewer_username
      FROM reviews r
      JOIN users u ON r.reviewer_id = u.id
      WHERE r.contract_id = $1
      ORDER BY r.created_at DESC
    `,
    values: [contractId],
  });

  return results.rows;
}

/**
 * Lista reviews recebidas por um usuário.
 *
 * @param {string} revieweeId
 * @returns {Promise<Review[]>}
 */
async function findByRevieweeId(revieweeId) {
  const results = await database.query({
    text: `
      SELECT r.*, u.username as reviewer_username
      FROM reviews r
      JOIN users u ON r.reviewer_id = u.id
      WHERE r.reviewee_id = $1
      ORDER BY r.created_at DESC
    `,
    values: [revieweeId],
  });

  return results.rows;
}

/**
 * Atualiza o reputation_score do usuário baseado na média das reviews recebidas.
 *
 * @param {string} userId
 * @returns {Promise<void>}
 */
async function updateUserReputation(userId) {
  await database.query({
    text: `
      UPDATE users
      SET
        reputation_score = (
          SELECT ROUND(AVG(rating)::numeric, 2)
          FROM reviews
          WHERE reviewee_id = $1
        ),
        reputation_count = (
          SELECT COUNT(*)
          FROM reviews
          WHERE reviewee_id = $1
        ),
        updated_at = timezone('utc', now())
      WHERE id = $1
    `,
    values: [userId],
  });
}

/**
 * @private
 */
function validateRating(rating) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new ValidationError({
      message: "Rating deve ser um número inteiro entre 1 e 5.",
      action: "Informe um rating válido (1, 2, 3, 4 ou 5).",
    });
  }
}

const review = {
  create,
  findByContractId,
  findByContractAndReviewer,
  findByRevieweeId,
  updateUserReputation,
};

export default review;
