import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";
import match from "models/match.js";
import contract from "models/contract.js";
import review from "models/review.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/users/[username]/reviews", () => {
  test("should return empty array for user with no reviews", async () => {
    const user = await orchestrator.createUser();

    const response = await fetch(
      `${webserver.origin}/api/v1/users/${user.username}/reviews`,
    );

    expect(response.status).toBe(200);
    const reviews = await response.json();
    expect(reviews).toEqual([]);
  });

  test("should return reviews received by user", async () => {
    const app = await orchestrator.createApp({ slug: "user-reviews-test" });
    const offerUser = await orchestrator.createUser();
    const demandUser = await orchestrator.createUser();

    await orchestrator.activateUser(offerUser);
    await orchestrator.activateUser(demandUser);

    const offer = await orchestrator.createOffer({
      app_id: app.id,
      user_id: offerUser.id,
      status: "active",
    });

    const demand = await orchestrator.createDemand({
      app_id: app.id,
      user_id: demandUser.id,
      status: "open",
    });

    const createdMatch = await orchestrator.createMatch({
      offer_id: offer.id,
      demand_id: demand.id,
      proposer_id: offerUser.id,
    });

    await match.update(createdMatch.id, { status: "accepted" });

    const createdContract = await orchestrator.createContract({
      match_id: createdMatch.id,
    });

    await contract.fund(createdContract.id);
    await contract.start(createdContract.id);
    await contract.deliver(createdContract.id);
    const completedContract = await contract.complete(createdContract.id);

    // Criar review do demand user para o offer user
    await review.create({
      contract_id: completedContract.id,
      reviewer_id: demandUser.id,
      rating: 5,
      comment: "Excelente profissional!",
    });

    // Buscar reviews do offer user
    const response = await fetch(
      `${webserver.origin}/api/v1/users/${offerUser.username}/reviews`,
    );

    expect(response.status).toBe(200);
    const reviews = await response.json();
    expect(reviews.length).toBe(1);
    expect(reviews[0].rating).toBe(5);
    expect(reviews[0].comment).toBe("Excelente profissional!");
    expect(reviews[0].reviewee_id).toBe(offerUser.id);
    expect(reviews[0].reviewer_username).toBe(demandUser.username);
  });

  test("should return 404 for non-existent user", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/users/nonexistentuser/reviews`,
    );

    expect(response.status).toBe(404);
  });

  test("should update user reputation after review", async () => {
    const app = await orchestrator.createApp({ slug: "reputation-test" });
    const offerUser = await orchestrator.createUser();
    const demandUser = await orchestrator.createUser();

    await orchestrator.activateUser(offerUser);
    await orchestrator.activateUser(demandUser);

    // Criar primeiro contrato
    const offer1 = await orchestrator.createOffer({
      app_id: app.id,
      user_id: offerUser.id,
      status: "active",
    });

    const demand1 = await orchestrator.createDemand({
      app_id: app.id,
      user_id: demandUser.id,
      status: "open",
    });

    const match1 = await orchestrator.createMatch({
      offer_id: offer1.id,
      demand_id: demand1.id,
      proposer_id: offerUser.id,
    });

    await match.update(match1.id, { status: "accepted" });
    const contract1 = await orchestrator.createContract({
      match_id: match1.id,
    });
    await contract.fund(contract1.id);
    await contract.start(contract1.id);
    await contract.deliver(contract1.id);
    const completed1 = await contract.complete(contract1.id);

    // Criar review (rating 5)
    await review.create({
      contract_id: completed1.id,
      reviewer_id: demandUser.id,
      rating: 5,
    });

    // Criar segundo contrato
    const offer2 = await orchestrator.createOffer({
      app_id: app.id,
      user_id: offerUser.id,
      status: "active",
    });

    const demand2 = await orchestrator.createDemand({
      app_id: app.id,
      user_id: demandUser.id,
      status: "open",
    });

    const match2 = await orchestrator.createMatch({
      offer_id: offer2.id,
      demand_id: demand2.id,
      proposer_id: offerUser.id,
    });

    await match.update(match2.id, { status: "accepted" });
    const contract2 = await orchestrator.createContract({
      match_id: match2.id,
    });
    await contract.fund(contract2.id);
    await contract.start(contract2.id);
    await contract.deliver(contract2.id);
    const completed2 = await contract.complete(contract2.id);

    // Criar review (rating 3)
    await review.create({
      contract_id: completed2.id,
      reviewer_id: demandUser.id,
      rating: 3,
    });

    // Verificar reputação do offer user
    const response = await fetch(
      `${webserver.origin}/api/v1/users/${offerUser.username}`,
    );

    expect(response.status).toBe(200);
    const userData = await response.json();

    // Média de 5 e 3 = 4.00
    expect(userData.reputation_score).toBe("4.00");
    expect(userData.reputation_count).toBe(2);
  });
});
