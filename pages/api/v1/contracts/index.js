import { createRouter } from "next-connect";
import controller from "infra/controller.js";
import contract from "models/contract.js";

export default createRouter()
  .use(controller.injectAnonymousOrUser)
  .get(getHandler)
  .post(controller.canRequest("create:contract"), postHandler)
  .handler(controller.errorHandlers);

async function getHandler(request, response) {
  const filters = {};

  if (request.query.match_id) {
    filters.match_id = request.query.match_id;
  }

  if (request.query.user_id) {
    filters.user_id = request.query.user_id;
  }

  if (request.query.offer_user_id) {
    filters.offer_user_id = request.query.offer_user_id;
  }

  if (request.query.demand_user_id) {
    filters.demand_user_id = request.query.demand_user_id;
  }

  if (request.query.status) {
    filters.status = request.query.status;
  }

  if (request.query.escrow_status) {
    filters.escrow_status = request.query.escrow_status;
  }

  const contracts = await contract.findAll(filters);
  return response.status(200).json(contracts);
}

async function postHandler(request, response) {
  const contractInput = request.body;

  const newContract = await contract.createFromMatch(contractInput);
  return response.status(201).json(newContract);
}
