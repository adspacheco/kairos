import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import match from "models/match.js";
import offer from "models/offer.js";
import demand from "models/demand.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:match"), postHandler)
  .handler(controller.errorHandlers);

/**
 * GET /api/v1/offers/[id]/matches
 * Retorna demandas compatíveis com a oferta (com score calculado).
 */
async function getHandler(request, response) {
  const { id } = request.query;
  const compatibleDemands = await match.findCompatibleDemands(id);
  return response.status(200).json(compatibleDemands);
}

/**
 * POST /api/v1/offers/[id]/matches
 * Propoe um match (demanda -> oferta).
 * O proposer deve ser o dono da demanda.
 */
async function postHandler(request, response) {
  const { id: offerId } = request.query;
  const user = request.context.user;
  const { demand_id, message, terms } = request.body;

  // Verifica se a demanda pertence ao usuario
  const demandData = await demand.findOneById(demand_id);
  if (demandData.user_id !== user.id) {
    throw new ForbiddenError({
      message: "Voce so pode propor match com suas proprias demandas.",
      action: "Verifique se a demanda pertence a voce.",
    });
  }

  // Verifica se a oferta existe
  await offer.findOneById(offerId);

  const createdMatch = await match.create({
    offer_id: offerId,
    demand_id,
    proposer_id: user.id,
    message,
    terms,
  });

  return response.status(201).json(createdMatch);
}
