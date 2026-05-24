import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";
import match from "models/match.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("Contract Flow", () => {
  let app, offerUser, demandUser, offer, demand, acceptedMatch, contractData;
  let offerSession, demandSession;

  beforeAll(async () => {
    // Setup
    app = await orchestrator.createApp({ slug: "contract-flow-test" });
    offerUser = await orchestrator.createUser();
    demandUser = await orchestrator.createUser();

    await orchestrator.activateUser(offerUser);
    await orchestrator.activateUser(demandUser);
    await orchestrator.addFeaturesToUser(offerUser, [
      "create:contract",
      "update:contract",
    ]);
    await orchestrator.addFeaturesToUser(demandUser, [
      "create:contract",
      "update:contract",
    ]);

    offer = await orchestrator.createOffer({
      app_id: app.id,
      user_id: offerUser.id,
      status: "active",
    });

    demand = await orchestrator.createDemand({
      app_id: app.id,
      user_id: demandUser.id,
      status: "open",
    });

    const createdMatch = await orchestrator.createMatch({
      offer_id: offer.id,
      demand_id: demand.id,
      proposer_id: offerUser.id,
      terms: { value: 5000 },
    });

    acceptedMatch = await match.update(createdMatch.id, { status: "accepted" });

    offerSession = await orchestrator.createSession(offerUser);
    demandSession = await orchestrator.createSession(demandUser);
  });

  test("1. Create contract from accepted match", async () => {
    const response = await fetch(`${webserver.origin}/api/v1/contracts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${demandSession.token}`,
      },
      body: JSON.stringify({
        match_id: acceptedMatch.id,
        terms: { value: 5000, deadline: "2025-12-31" },
      }),
    });

    expect(response.status).toBe(201);
    contractData = await response.json();
    expect(contractData.status).toBe("pending_funding");
    expect(contractData.escrow_status).toBe("pending");
  });

  test("2. Fund contract (by demand user)", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${contractData.id}/fund`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${demandSession.token}`,
        },
      },
    );

    expect(response.status).toBe(200);
    const funded = await response.json();
    expect(funded.status).toBe("funded");
    expect(funded.escrow_status).toBe("funded");
    expect(funded.funded_at).not.toBeNull();
  });

  test("2b. Fund fails if not demand user", async () => {
    // Criar novo contrato para testar
    const newApp = await orchestrator.createApp({ slug: "fund-fail-test" });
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

    const createRes = await fetch(`${webserver.origin}/api/v1/contracts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${demandSession.token}`,
      },
      body: JSON.stringify({ match_id: newMatch.id }),
    });
    const newContract = await createRes.json();

    // Offer user tenta fundar
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${newContract.id}/fund`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${offerSession.token}`,
        },
      },
    );

    expect(response.status).toBe(403);
  });

  test("3. Start work (by offer user)", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${contractData.id}/start`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${offerSession.token}`,
        },
      },
    );

    expect(response.status).toBe(200);
    const started = await response.json();
    expect(started.status).toBe("in_progress");
  });

  test("4. Deliver work (by offer user)", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${contractData.id}/deliver`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${offerSession.token}`,
        },
      },
    );

    expect(response.status).toBe(200);
    const delivered = await response.json();
    expect(delivered.status).toBe("delivered");
    expect(delivered.delivered_at).not.toBeNull();
  });

  test("5. Complete contract (by demand user)", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${contractData.id}/complete`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${demandSession.token}`,
        },
      },
    );

    expect(response.status).toBe(200);
    const completed = await response.json();
    expect(completed.status).toBe("completed");
    expect(completed.escrow_status).toBe("released");
    expect(completed.completed_at).not.toBeNull();
  });
});

describe("Contract Dispute Flow", () => {
  test("Open dispute during in_progress", async () => {
    const app = await orchestrator.createApp({ slug: "dispute-test" });
    const offerUser = await orchestrator.createUser();
    const demandUser = await orchestrator.createUser();

    await orchestrator.activateUser(offerUser);
    await orchestrator.activateUser(demandUser);
    await orchestrator.addFeaturesToUser(demandUser, [
      "create:contract",
      "update:contract",
    ]);
    await orchestrator.addFeaturesToUser(offerUser, ["update:contract"]);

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

    const demandSession = await orchestrator.createSession(demandUser);
    const offerSession = await orchestrator.createSession(offerUser);

    // Create contract
    const createRes = await fetch(`${webserver.origin}/api/v1/contracts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${demandSession.token}`,
      },
      body: JSON.stringify({ match_id: createdMatch.id }),
    });
    const contract = await createRes.json();

    // Fund
    await fetch(`${webserver.origin}/api/v1/contracts/${contract.id}/fund`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${demandSession.token}`,
      },
    });

    // Start
    await fetch(`${webserver.origin}/api/v1/contracts/${contract.id}/start`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${offerSession.token}`,
      },
    });

    // Dispute
    const disputeRes = await fetch(
      `${webserver.origin}/api/v1/contracts/${contract.id}/dispute`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${demandSession.token}`,
        },
        body: JSON.stringify({
          reason: "Trabalho nao esta conforme combinado",
        }),
      },
    );

    expect(disputeRes.status).toBe(200);
    const disputed = await disputeRes.json();
    expect(disputed.status).toBe("disputed");
    expect(disputed.metadata.dispute.reason).toBe(
      "Trabalho nao esta conforme combinado",
    );
  });
});

describe("Contract Cancel Flow", () => {
  test("Cancel contract before funding", async () => {
    const app = await orchestrator.createApp({ slug: "cancel-test" });
    const offerUser = await orchestrator.createUser();
    const demandUser = await orchestrator.createUser();

    await orchestrator.activateUser(demandUser);
    await orchestrator.addFeaturesToUser(demandUser, [
      "create:contract",
      "update:contract",
    ]);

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

    const demandSession = await orchestrator.createSession(demandUser);

    // Create contract
    const createRes = await fetch(`${webserver.origin}/api/v1/contracts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `session_id=${demandSession.token}`,
      },
      body: JSON.stringify({ match_id: createdMatch.id }),
    });
    const contract = await createRes.json();

    // Cancel
    const cancelRes = await fetch(
      `${webserver.origin}/api/v1/contracts/${contract.id}/cancel`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${demandSession.token}`,
        },
      },
    );

    expect(cancelRes.status).toBe(200);
    const cancelled = await cancelRes.json();
    expect(cancelled.status).toBe("cancelled");
    expect(cancelled.escrow_status).toBe("pending");
  });
});
