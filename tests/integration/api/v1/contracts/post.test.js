import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";
import match from "models/match.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/contracts", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/contracts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          match_id: "00000000-0000-0000-0000-000000000000",
        }),
      });

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });
  });

  describe("Authenticated user", () => {
    test("With valid accepted match", async () => {
      const app = await orchestrator.createApp({ slug: "contracts-test-1" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(offerUser);
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["create:contract"]);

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
        terms: { value: 1000 },
      });

      // Aceita o match
      await match.update(createdMatch.id, { status: "accepted" });

      const session = await orchestrator.createSession(demandUser);

      const response = await fetch(`${webserver.origin}/api/v1/contracts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          match_id: createdMatch.id,
          terms: { value: 1000, deadline: "2025-12-31" },
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.match_id).toBe(createdMatch.id);
      expect(responseBody.offer_user_id).toBe(offerUser.id);
      expect(responseBody.demand_user_id).toBe(demandUser.id);
      expect(responseBody.status).toBe("pending_funding");
      expect(responseBody.escrow_status).toBe("pending");
      expect(responseBody.terms.value).toBe(1000);
    });

    test("With pending match (not accepted)", async () => {
      const app = await orchestrator.createApp({ slug: "contracts-test-2" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["create:contract"]);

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

      // Match ainda esta pending
      const session = await orchestrator.createSession(demandUser);

      const response = await fetch(`${webserver.origin}/api/v1/contracts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          match_id: createdMatch.id,
        }),
      });

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("With non-existent match_id", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:contract"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/contracts`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          match_id: "00000000-0000-0000-0000-000000000000",
        }),
      });

      expect(response.status).toBe(404);
      expect((await response.json()).name).toBe("NotFoundError");
    });
  });
});
