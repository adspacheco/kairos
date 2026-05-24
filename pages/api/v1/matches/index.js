import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import match from "models/match.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .handler(controller.errorHandlers);

/**
 * GET /api/v1/matches
 * Lista matches com filtros opcionais.
 */
async function getHandler(request, response) {
  const filters = {};

  if (request.query.offer_id) {
    filters.offer_id = request.query.offer_id;
  }

  if (request.query.demand_id) {
    filters.demand_id = request.query.demand_id;
  }

  if (request.query.proposer_id) {
    filters.proposer_id = request.query.proposer_id;
  }

  if (request.query.status) {
    filters.status = request.query.status;
  }

  const matches = await match.findAll(filters);
  return response.status(200).json(matches);
}
