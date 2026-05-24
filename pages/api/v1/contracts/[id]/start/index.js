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
  const userStarting = request.context.user;

  const currentContract = await contract.findOneById(id);

  // Apenas quem criou a oferta pode iniciar o trabalho
  if (currentContract.offer_user_id !== userStarting.id) {
    throw new ForbiddenError({
      message: "Apenas o ofertante pode iniciar o trabalho.",
      action: "Verifique se voce eh o ofertante deste contrato.",
    });
  }

  const startedContract = await contract.start(id);
  return response.status(200).json(startedContract);
}
