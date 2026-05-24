import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import match from "models/match.js";
import demand from "models/demand.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(controller.canRequest("read:match"), getHandler)
  .patch(controller.canRequest("update:match"), patchHandler)
  .handler(controller.errorHandlers);

/**
 * GET /api/v1/matches/[id]
 * Retorna detalhes de um match.
 */
async function getHandler(request, response) {
  const { id } = request.query;
  const user = request.context.user;

  const foundMatch = await match.findOneById(id);

  // Apenas envolvidos podem ver o match
  const demandData = await demand.findOneById(foundMatch.demand_id);

  const isProposer = foundMatch.proposer_id === user.id;
  const isDemandOwner = demandData.user_id === user.id;

  if (!isProposer && !isDemandOwner) {
    throw new ForbiddenError({
      message: "Você não tem permissão para ver este match.",
      action: "Verifique se você está envolvido neste match.",
    });
  }

  return response.status(200).json(foundMatch);
}

/**
 * PATCH /api/v1/matches/[id]
 * Aceita ou rejeita um match.
 * Apenas o dono da demanda pode aceitar/rejeitar.
 */
async function patchHandler(request, response) {
  const { id } = request.query;
  const user = request.context.user;
  const matchInput = request.body;

  const currentMatch = await match.findOneById(id);
  const demandData = await demand.findOneById(currentMatch.demand_id);

  // Apenas o dono da demanda pode aceitar/rejeitar
  if (demandData.user_id !== user.id) {
    throw new ForbiddenError({
      message: "Apenas o dono da demanda pode aceitar ou rejeitar o match.",
      action: "Verifique se a demanda pertence a você.",
    });
  }

  const updatedMatch = await match.update(id, matchInput);
  return response.status(200).json(updatedMatch);
}
