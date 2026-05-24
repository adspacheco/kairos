import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import demand from "models/demand.js";
import app from "models/app.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:demand"), postHandler)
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

  const demands = await demand.findAll(filters);
  return response.status(200).json(demands);
}

async function postHandler(request, response) {
  const userCreating = request.context.user;
  const demandInput = request.body;

  // Verifica se o app existe
  await app.findOneById(demandInput.app_id);

  // Usuário só pode criar demanda em seu próprio nome
  if (demandInput.user_id && demandInput.user_id !== userCreating.id) {
    throw new ForbiddenError({
      message: "Você não pode criar uma demanda em nome de outro usuário.",
      action: "Remova o campo user_id ou use seu próprio id.",
    });
  }

  const newDemand = await demand.create({
    ...demandInput,
    user_id: userCreating.id,
  });

  return response.status(201).json(newDemand);
}
