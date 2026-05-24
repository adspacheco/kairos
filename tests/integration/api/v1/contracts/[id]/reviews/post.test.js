import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";
import match from "models/match.js";
import contract from "models/contract.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/contracts/[id]/reviews", () => {
  describe("Anonymous user", () => {
    test("should return 403 when trying to create review without authentication", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/fake-id/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rating: 5 }),
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    let app, offerUser, demandUser, completedContract;
    let offerSession, demandSession;

    beforeAll(async () => {
      app = await orchestrator.createApp({ slug: "review-test" });
      offerUser = await orchestrator.createUser();
      demandUser = await orchestrator.createUser();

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

      // Completar o contrato
      await contract.fund(createdContract.id);
      await contract.start(createdContract.id);
      await contract.deliver(createdContract.id);
      completedContract = await contract.complete(createdContract.id);

      offerSession = await orchestrator.createSession(offerUser);
      demandSession = await orchestrator.createSession(demandUser);
    });

    test("should create review successfully from offer user", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${offerSession.token}`,
          },
          body: JSON.stringify({
            rating: 5,
            comment: "Excelente demandante!",
          }),
        },
      );

      expect(response.status).toBe(201);
      const review = await response.json();
      expect(review.rating).toBe(5);
      expect(review.comment).toBe("Excelente demandante!");
      expect(review.reviewer_id).toBe(offerUser.id);
      expect(review.reviewee_id).toBe(demandUser.id);
    });

    test("should create review successfully from demand user", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${demandSession.token}`,
          },
          body: JSON.stringify({
            rating: 4,
            comment: "Bom trabalho!",
          }),
        },
      );

      expect(response.status).toBe(201);
      const review = await response.json();
      expect(review.rating).toBe(4);
      expect(review.reviewer_id).toBe(demandUser.id);
      expect(review.reviewee_id).toBe(offerUser.id);
    });

    test("should return 400 when trying to create duplicate review", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${offerSession.token}`,
          },
          body: JSON.stringify({ rating: 5 }),
        },
      );

      expect(response.status).toBe(400);
      const error = await response.json();
      expect(error.message).toContain("já avaliou");
    });

    test("should return 400 for invalid rating", async () => {
      // Criar novo contrato completado para este teste
      const newApp = await orchestrator.createApp({ slug: "review-invalid" });
      const newOffer = await orchestrator.createOffer({
        app_id: newApp.id,
        user_id: offerUser.id,
        status: "active",
      });
      const newDemand = await orchestrator.createDemand({
        app_id: newApp.id,
        user_id: demandUser.id,
        status: "open",
      });
      const newMatch = await orchestrator.createMatch({
        offer_id: newOffer.id,
        demand_id: newDemand.id,
        proposer_id: offerUser.id,
      });
      await match.update(newMatch.id, { status: "accepted" });
      const newContract = await orchestrator.createContract({
        match_id: newMatch.id,
      });
      await contract.fund(newContract.id);
      await contract.start(newContract.id);
      await contract.deliver(newContract.id);
      const completedNew = await contract.complete(newContract.id);

      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${completedNew.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${offerSession.token}`,
          },
          body: JSON.stringify({ rating: 6 }),
        },
      );

      expect(response.status).toBe(400);
      const error = await response.json();
      expect(error.message).toContain("entre 1 e 5");
    });

    test("should return 400 when contract is not completed", async () => {
      const newApp = await orchestrator.createApp({ slug: "review-pending" });
      const newOffer = await orchestrator.createOffer({
        app_id: newApp.id,
        user_id: offerUser.id,
        status: "active",
      });
      const newDemand = await orchestrator.createDemand({
        app_id: newApp.id,
        user_id: demandUser.id,
        status: "open",
      });
      const newMatch = await orchestrator.createMatch({
        offer_id: newOffer.id,
        demand_id: newDemand.id,
        proposer_id: offerUser.id,
      });
      await match.update(newMatch.id, { status: "accepted" });
      const pendingContract = await orchestrator.createContract({
        match_id: newMatch.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${pendingContract.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${offerSession.token}`,
          },
          body: JSON.stringify({ rating: 5 }),
        },
      );

      expect(response.status).toBe(400);
      const error = await response.json();
      expect(error.message).toContain("completados");
    });

    test("should return 400 when user is not part of contract", async () => {
      const outsideUser = await orchestrator.createUser();
      await orchestrator.activateUser(outsideUser);
      const outsideSession = await orchestrator.createSession(outsideUser);

      const response = await fetch(
        `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${outsideSession.token}`,
          },
          body: JSON.stringify({ rating: 5 }),
        },
      );

      expect(response.status).toBe(400);
      const error = await response.json();
      expect(error.message).toContain("não participa");
    });
  });
});

describe("GET /api/v1/contracts/[id]/reviews", () => {
  test("should list reviews for a contract", async () => {
    const app = await orchestrator.createApp({ slug: "review-list" });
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

    const offerSession = await orchestrator.createSession(offerUser);
    const demandSession = await orchestrator.createSession(demandUser);

    // Criar reviews
    await fetch(
      `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${offerSession.token}`,
        },
        body: JSON.stringify({ rating: 5, comment: "Otimo!" }),
      },
    );

    await fetch(
      `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${demandSession.token}`,
        },
        body: JSON.stringify({ rating: 4, comment: "Muito bom!" }),
      },
    );

    // Listar reviews
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${completedContract.id}/reviews`,
    );

    expect(response.status).toBe(200);
    const reviews = await response.json();
    expect(reviews.length).toBe(2);
  });
});
