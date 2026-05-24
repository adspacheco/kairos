import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import offer from "models/offer.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .patch(controller.canRequest("update:offer"), patchHandler)
  .delete(controller.canRequest("delete:offer"), deleteHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { id } = request.query;
  const foundOffer = await offer.findOneById(id);
  return response.status(200).json(foundOffer);
}

async function patchHandler(request, response) {
  const { id } = request.query;
  const userUpdating = request.context.user;
  const offerInput = request.body;

  const currentOffer = await offer.findOneById(id);

  // Usuário só pode atualizar própria oferta
  if (currentOffer.user_id !== userUpdating.id) {
    throw new ForbiddenError({
      message: "Você não pode atualizar uma oferta de outro usuário.",
      action: "Verifique se esta oferta pertence a você.",
    });
  }

  const updatedOffer = await offer.update(id, offerInput);
  return response.status(200).json(updatedOffer);
}

async function deleteHandler(request, response) {
  const { id } = request.query;
  const userDeleting = request.context.user;

  const currentOffer = await offer.findOneById(id);

  // Usuário só pode deletar própria oferta
  if (currentOffer.user_id !== userDeleting.id) {
    throw new ForbiddenError({
      message: "Você não pode deletar uma oferta de outro usuário.",
      action: "Verifique se esta oferta pertence a você.",
    });
  }

  await offer.remove(id);
  return response.status(204).send();
}
