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
  const userCancelling = request.context.user;

  const currentContract = await contract.findOneById(id);

  if (!isParty(currentContract, userCancelling.id)) {
    throw new ForbiddenError({
      message: "Voce nao pode cancelar um contrato do qual nao faz parte.",
      action: "Verifique se voce eh parte deste contrato.",
    });
  }

  const cancelledContract = await contract.cancel(id);
  return response.status(200).json(cancelledContract);
}

function isParty(contractData, userId) {
  return (
    contractData.offer_user_id === userId ||
    contractData.demand_user_id === userId
  );
}
