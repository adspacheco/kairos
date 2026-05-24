import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/offers/[id]/matches", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/offers/00000000-0000-0000-0000-000000000000/matches`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            demand_id: "00000000-0000-0000-0000-000000000000",
          }),
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });
  });

  describe("Authenticated user (demandante)", () => {
    test("Propose match to an offer with own demand", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-demandante-propoe",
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
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["create:match"]);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: {
          title: "Dev React",
          skills: ["react", "node"],
        },
        status: "active",
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: {
          title: "Preciso de Dev React",
          required_skills: ["react"],
        },
        status: "open",
      });

      const session = await orchestrator.createSession(demandUser);

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            demand_id: demand.id,
            message: "Gostei do seu perfil, vamos trabalhar juntos?",
            terms: {
              value: 5000,
              deadline: "2025-06-01",
            },
          }),
        },
      );

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.offer_id).toBe(offer.id);
      expect(responseBody.demand_id).toBe(demand.id);
      expect(responseBody.proposer_id).toBe(demandUser.id);
      expect(responseBody.status).toBe("pending");
      expect(responseBody.score).toBe(10);
      expect(responseBody.message).toBe(
        "Gostei do seu perfil, vamos trabalhar juntos?",
      );
      expect(responseBody.terms.value).toBe(5000);
    });

    test("Cannot propose match with another user's demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-outra-demanda" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();
      const otherUser = await orchestrator.createUser();

      await orchestrator.activateUser(otherUser);
      await orchestrator.addFeaturesToUser(otherUser, ["create:match"]);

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

      const session = await orchestrator.createSession(otherUser);

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            demand_id: demand.id,
          }),
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });

    test("With non-existent offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-offer-404" });
      const demandUser = await orchestrator.createUser();
      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["create:match"]);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        status: "open",
      });

      const session = await orchestrator.createSession(demandUser);

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/00000000-0000-0000-0000-000000000000/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            demand_id: demand.id,
          }),
        },
      );

      expect(response.status).toBe(404);
      expect((await response.json()).name).toBe("NotFoundError");
    });

    test("With non-existent demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-demand-404" });
      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();

      await orchestrator.activateUser(demandUser);
      await orchestrator.addFeaturesToUser(demandUser, ["create:match"]);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        status: "active",
      });

      const session = await orchestrator.createSession(demandUser);

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}/matches`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            demand_id: "00000000-0000-0000-0000-000000000000",
          }),
        },
      );

      expect(response.status).toBe(404);
      expect((await response.json()).name).toBe("NotFoundError");
    });
  });
});
