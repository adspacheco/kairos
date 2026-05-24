import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/matches/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-anon" });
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
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "accepted" }),
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Demand owner accepting match", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-accept-match" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["update:match"]);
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
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "accepted" }),
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.status).toBe("accepted");
    });

    test("Demand owner rejecting match", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-reject-match" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["update:match"]);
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
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "rejected" }),
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.status).toBe("rejected");
    });

    test("Proposer trying to accept own match", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-self-accept" });
      const offerUser = await orchestrator.createUser();
      await orchestrator.activateUser(offerUser);
      await orchestrator.addFeaturesToUser(offerUser, ["update:match"]);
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
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "accepted" }),
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });

    test("With invalid status", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-invalid-status" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["update:match"]);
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
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "invalid_status" }),
        },
      );

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("Updating terms", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-update-terms" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["update:match"]);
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
        terms: { value: 5000 },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/matches/${match.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            terms: { value: 4500, deadline: "2025-07-01" },
            status: "accepted",
          }),
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody.terms.value).toBe(4500);
      expect(responseBody.terms.deadline).toBe("2025-07-01");
      expect(responseBody.status).toBe("accepted");
    });
  });
});
