import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import app from "models/app.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:app"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const apps = await app.findAll();
  return response.status(200).json(apps);
}

async function postHandler(request, response) {
  const appInputValues = request.body;
  const newApp = await app.create(appInputValues);
  return response.status(201).json(newApp);
}
