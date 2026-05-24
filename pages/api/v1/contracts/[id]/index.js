import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import contract from "models/contract.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .patch(controller.canRequest("update:contract"), patchHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { id } = request.query;
  const foundContract = await contract.findOneById(id);
  return response.status(200).json(foundContract);
}

async function patchHandler(request, response) {
  const { id } = request.query;
  const userUpdating = request.context.user;
  const contractInput = request.body;

  const currentContract = await contract.findOneById(id);

  if (!isParty(currentContract, userUpdating.id)) {
    throw new ForbiddenError({
      message: "Voce nao pode atualizar um contrato do qual nao faz parte.",
      action: "Verifique se voce eh parte deste contrato.",
    });
  }

  const updatedContract = await contract.update(id, contractInput);
  return response.status(200).json(updatedContract);
}

function isParty(contractData, userId) {
  return (
    contractData.offer_user_id === userId ||
    contractData.demand_user_id === userId
  );
}
