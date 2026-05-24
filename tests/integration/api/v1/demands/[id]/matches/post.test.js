import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/demands/[id]/matches", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-match-anon" });
      const user = await orchestrator.createUser();
      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });
      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offer_id: offer.id }),
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Proposing match with own offer", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-match-valid",
        matching_rules: [
          {
            offer_field: "skills",
            demand_field: "required_skills",
            operation: "array_intersects",
            weight: 10,
          },
        ],
      });

      const offerUser = await orchestrator.createUser();
      await orchestrator.activateUser(offerUser);
      await orchestrator.addFeaturesToUser(offerUser, ["create:match"]);
      const session = await orchestrator.createSession(offerUser);

      const demandUser = await orchestrator.createUser();

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: { skills: ["react", "node"] },
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: { required_skills: ["react"] },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            offer_id: offer.id,
            message: "Tenho experiência com React",
            terms: { value: 5000, deadline: "2025-06-01" },
          }),
        },
      );

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.offer_id).toBe(offer.id);
      expect(responseBody.demand_id).toBe(demand.id);
      expect(responseBody.proposer_id).toBe(offerUser.id);
      expect(responseBody.status).toBe("pending");
      expect(responseBody.score).toBe(10);
      expect(responseBody.message).toBe("Tenho experiência com React");
      expect(responseBody.terms.value).toBe(5000);
    });

    test("Trying to propose with another user's offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-match-other" });

      const offerOwner = await orchestrator.createUser();
      const anotherUser = await orchestrator.createUser();
      await orchestrator.activateUser(anotherUser);
      await orchestrator.addFeaturesToUser(anotherUser, ["create:match"]);
      const session = await orchestrator.createSession(anotherUser);

      const demandUser = await orchestrator.createUser();

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerOwner.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ offer_id: offer.id }),
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });

    test("With offer and demand from different apps", async () => {
      const app1 = await orchestrator.createApp({ slug: "gigs-app1" });
      const app2 = await orchestrator.createApp({ slug: "gigs-app2" });

      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:match"]);
      const session = await orchestrator.createSession(user);

      const offer = await orchestrator.createOffer({
        app_id: app1.id,
        user_id: user.id,
      });

      const demand = await orchestrator.createDemand({
        app_id: app2.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ offer_id: offer.id }),
        },
      );

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("With non-existent offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-no-offer" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:match"]);
      const session = await orchestrator.createSession(user);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            offer_id: "00000000-0000-0000-0000-000000000000",
          }),
        },
      );

      expect(response.status).toBe(404);
    });
  });
});
