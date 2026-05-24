import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import app from "models/app.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .patch(controller.canRequest("update:app"), patchHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { slug } = request.query;

  // Aceita tanto slug quanto UUID
  const isUUID =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      slug,
    );
  const foundApp = isUUID
    ? await app.findOneById(slug)
    : await app.findOneBySlug(slug);

  return response.status(200).json(foundApp);
}

async function patchHandler(request, response) {
  const { slug } = request.query;
  const foundApp = await app.findOneBySlug(slug);
  const appInputValues = request.body;
  const updatedApp = await app.update(foundApp.id, appInputValues);
  return response.status(200).json(updatedApp);
}
