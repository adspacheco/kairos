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
  const userDelivering = request.context.user;

  const currentContract = await contract.findOneById(id);

  // Apenas quem criou a oferta pode entregar
  if (currentContract.offer_user_id !== userDelivering.id) {
    throw new ForbiddenError({
      message: "Apenas o ofertante pode marcar como entregue.",
      action: "Verifique se voce eh o ofertante deste contrato.",
    });
  }

  const deliveredContract = await contract.deliver(id);
  return response.status(200).json(deliveredContract);
}
