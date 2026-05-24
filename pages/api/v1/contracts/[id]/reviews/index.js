import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import review from "models/review.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:review"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const { id } = request.query;
  const reviews = await review.findByContractId(id);
  return response.status(200).json(reviews);
}

async function postHandler(request, response) {
  const { id } = request.query;
  const reviewerId = request.context.user.id;
  const { rating, comment } = request.body;

  const newReview = await review.create({
    contract_id: id,
    reviewer_id: reviewerId,
    rating,
    comment,
  });

  return response.status(201).json(newReview);
}
