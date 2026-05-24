import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import user from "models/user.js";
import review from "models/review.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { username } = request.query;

  // Busca o usuário pelo username para obter o ID
  const userFound = await user.findOneByUsername(username);

  // Busca as reviews recebidas pelo usuário
  const reviews = await review.findByRevieweeId(userFound.id);

  return response.status(200).json(reviews);
}
