import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";
import match from "models/match.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/contracts", () => {
  test("List all contracts", async () => {
    const app = await orchestrator.createApp({ slug: "contracts-list-test" });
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

    await orchestrator.createContract({ match_id: createdMatch.id });

    const response = await fetch(`${webserver.origin}/api/v1/contracts`);

    expect(response.status).toBe(200);
    const contracts = await response.json();
    expect(Array.isArray(contracts)).toBe(true);
    expect(contracts.length).toBeGreaterThanOrEqual(1);
  });

  test("Filter by user_id", async () => {
    const app = await orchestrator.createApp({ slug: "contracts-filter-test" });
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

    await orchestrator.createContract({ match_id: createdMatch.id });

    // Filter by offer_user_id
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts?user_id=${offerUser.id}`,
    );

    expect(response.status).toBe(200);
    const contracts = await response.json();
    expect(contracts.length).toBeGreaterThanOrEqual(1);
    expect(
      contracts.every(
        (c) =>
          c.offer_user_id === offerUser.id || c.demand_user_id === offerUser.id,
      ),
    ).toBe(true);
  });

  test("Filter by status", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts?status=pending_funding`,
    );

    expect(response.status).toBe(200);
    const contracts = await response.json();
    expect(contracts.every((c) => c.status === "pending_funding")).toBe(true);
  });
});

describe("GET /api/v1/contracts/[id]", () => {
  test("Get existing contract", async () => {
    const app = await orchestrator.createApp({ slug: "contracts-get-test" });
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

    const contract = await orchestrator.createContract({
      match_id: createdMatch.id,
    });

    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/${contract.id}`,
    );

    expect(response.status).toBe(200);
    const responseBody = await response.json();
    expect(responseBody.id).toBe(contract.id);
    expect(responseBody.match_id).toBe(createdMatch.id);
  });

  test("Get non-existent contract", async () => {
    const response = await fetch(
      `${webserver.origin}/api/v1/contracts/00000000-0000-0000-0000-000000000000`,
    );

    expect(response.status).toBe(404);
    expect((await response.json()).name).toBe("NotFoundError");
  });
});
