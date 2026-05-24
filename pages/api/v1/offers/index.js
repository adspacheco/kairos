import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import offer from "models/offer.js";
import app from "models/app.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:offer"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const filters = {};

  if (request.query.app_id) {
    filters.app_id = request.query.app_id;
  }

  if (request.query.app_slug) {
    const foundApp = await app.findOneBySlug(request.query.app_slug);
    filters.app_id = foundApp.id;
  }

  if (request.query.user_id) {
    filters.user_id = request.query.user_id;
  }

  if (request.query.status) {
    filters.status = request.query.status;
  }

  const offers = await offer.findAll(filters);
  return response.status(200).json(offers);
}

async function postHandler(request, response) {
  const userCreating = request.context.user;
  const offerInput = request.body;

  // Verifica se o app existe
  await app.findOneById(offerInput.app_id);

  // Usuário só pode criar oferta em seu próprio nome
  if (offerInput.user_id && offerInput.user_id !== userCreating.id) {
    throw new ForbiddenError({
      message: "Você não pode criar uma oferta em nome de outro usuário.",
      action: "Remova o campo user_id ou use seu próprio id.",
    });
  }

  const newOffer = await offer.create({
    ...offerInput,
    user_id: userCreating.id,
  });

  return response.status(201).json(newOffer);
}
