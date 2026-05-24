import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/matches/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-match-anon" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
      });

      const match = await orchestrator.createMatch({
        offer_id: offer.id,
        demand_id: demand.id,
        proposer_id: offerUser.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("As proposer (offer owner)", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-proposer" });
      const offerUser = await orchestrator.createUser();
      await orchestrator.activateUser(offerUser);
      await orchestrator.addFeaturesToUser(offerUser, ["read:match"]);
      const session = await orchestrator.createSession(offerUser);

      const demandUser = await orchestrator.createUser();

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
      });

      const match = await orchestrator.createMatch({
        offer_id: offer.id,
        demand_id: demand.id,
        proposer_id: offerUser.id,
        message: "Minha proposta",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.id).toBe(match.id);
      expect(responseBody.message).toBe("Minha proposta");
    });

    test("As demand owner", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-demand-own" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["read:match"]);
      const session = await orchestrator.createSession(demandUser);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
      });

      const match = await orchestrator.createMatch({
        offer_id: offer.id,
        demand_id: demand.id,
        proposer_id: offerUser.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );

      expect(response.status).toBe(200);
    });

    test("As unrelated user", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-unrelated" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      const unrelatedUser = await orchestrator.createUser();
      await orchestrator.activateUser(unrelatedUser);
      await orchestrator.addFeaturesToUser(unrelatedUser, ["read:match"]);
      const session = await orchestrator.createSession(unrelatedUser);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
      });

      const match = await orchestrator.createMatch({
        offer_id: offer.id,
        demand_id: demand.id,
        proposer_id: offerUser.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );

      expect(response.status).toBe(403);
    });

    test("With non-existent match", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["read:match"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/00000000-0000-0000-0000-000000000000`,
        {
          headers: { Cookie: `session_id=${session.token}` },
        },
      );

      expect(response.status).toBe(404);
    });
  });
});
