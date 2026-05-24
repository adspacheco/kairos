import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import demand from "models/demand.js";
import { ForbiddenError } from "infra/errors.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .patch(controller.canRequest("update:demand"), patchHandler)
  .delete(controller.canRequest("delete:demand"), deleteHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { id } = request.query;
  const foundDemand = await demand.findOneById(id);
  return response.status(200).json(foundDemand);
}

async function patchHandler(request, response) {
  const { id } = request.query;
  const userUpdating = request.context.user;
  const demandInput = request.body;

  const currentDemand = await demand.findOneById(id);

  // Usuário só pode atualizar própria demanda
  if (currentDemand.user_id !== userUpdating.id) {
    throw new ForbiddenError({
      message: "Você não pode atualizar uma demanda de outro usuário.",
      action: "Verifique se esta demanda pertence a você.",
    });
  }

  const updatedDemand = await demand.update(id, demandInput);
  return response.status(200).json(updatedDemand);
}

async function deleteHandler(request, response) {
  const { id } = request.query;
  const userDeleting = request.context.user;

  const currentDemand = await demand.findOneById(id);

  // Usuário só pode deletar própria demanda
  if (currentDemand.user_id !== userDeleting.id) {
    throw new ForbiddenError({
      message: "Você não pode deletar uma demanda de outro usuário.",
      action: "Verifique se esta demanda pertence a você.",
    });
  }

  await demand.remove(id);
  return response.status(204).send();
}
