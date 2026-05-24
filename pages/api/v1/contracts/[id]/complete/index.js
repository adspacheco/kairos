import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import contract from "models/contract.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .post(controller.canRequest("update:contract"), postHandler)
  .handler(controller.errorHandlers);

async function postHandler(request, response) {
  const { id } = request.query;
  const userCompleting = request.context.user;

  const currentContract = await contract.findOneById(id);

  // Apenas quem criou a demanda pode completar (liberar escrow)
  if (currentContract.demand_user_id !== userCompleting.id) {
    throw new ForbiddenError({
      message: "Apenas o demandante pode completar o contrato.",
      action: "Verifique se voce eh o demandante deste contrato.",
    });
  }

  const completedContract = await contract.complete(id);
  return response.status(200).json(completedContract);
}
