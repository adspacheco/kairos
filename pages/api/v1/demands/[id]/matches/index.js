import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import match from "models/match.js";
import demand from "models/demand.js";
import offer from "models/offer.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:match"), postHandler)
  .handler(controller.errorHandlers);

/**
 * GET /api/v1/demands/[id]/matches
 * Retorna ofertas compatíveis com a demanda (com score calculado).
 */
async function getHandler(request, response) {
  const { id } = request.query;
  const compatibleOffers = await match.findCompatibleOffers(id);
  return response.status(200).json(compatibleOffers);
}

/**
 * POST /api/v1/demands/[id]/matches
 * Propõe um match (oferta -> demanda).
 * O proposer deve ser o dono da oferta.
 */
async function postHandler(request, response) {
  const { id: demandId } = request.query;
  const user = request.context.user;
  const { offer_id, message, terms } = request.body;

  // Verifica se a oferta pertence ao usuário
  const offerData = await offer.findOneById(offer_id);
  if (offerData.user_id !== user.id) {
    throw new ForbiddenError({
      message: "Você só pode propor match com suas próprias ofertas.",
      action: "Verifique se a oferta pertence a você.",
    });
  }

  // Verifica se a demanda existe
  await demand.findOneById(demandId);

  const createdMatch = await match.create({
    offer_id,
    demand_id: demandId,
    proposer_id: user.id,
    message,
    terms,
  });

  return response.status(201).json(createdMatch);
}
