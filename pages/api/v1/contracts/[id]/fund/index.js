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
  const userFunding = request.context.user;

  const currentContract = await contract.findOneById(id);

  // Apenas quem criou a demanda pode fundar o escrow
  if (currentContract.demand_user_id !== userFunding.id) {
    throw new ForbiddenError({
      message: "Apenas o demandante pode fundar o contrato.",
      action: "Verifique se voce eh o demandante deste contrato.",
    });
  }

  const fundedContract = await contract.fund(id);
  return response.status(200).json(fundedContract);
}
