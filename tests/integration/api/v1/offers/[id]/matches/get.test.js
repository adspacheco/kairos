import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/offers/[id]/matches", () => {
  describe("Anonymous user", () => {
    test("With compatible demands", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-offer-match",
        matching_rules: [
          {
            offer_field: "skills",
            demand_field: "required_skills",
            operation: "array_intersects",
            weight: 10,
          },
          {
            offer_field: "hourly_rate",
            demand_field: "budget_max",
            operation: "less_than_or_equal",
            weight: 5,
          },
        ],
      });

      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: {
          title: "Dev React",
          skills: ["react", "node"],
          hourly_rate: 100,
        },
        status: "active",
      });

      // Demanda compatível (skills match + budget ok)
      await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: {
          title: "Preciso de React",
          required_skills: ["react"],
          budget_max: 150,
        },
        status: "open",
      });

      // Demanda parcialmente compatível (só skills)
      await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: {
          title: "Preciso de Node",
          required_skills: ["node"],
          budget_max: 50,
        },
        status: "open",
      });

      // Demanda parcialmente compatível (só budget ok, skills não match)
      await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: {
          title: "Preciso de Designer",
          required_skills: ["figma"],
          budget_max: 200,
        },
        status: "open",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}/matches`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      // 3 demandas com score > 0
      expect(responseBody).toHaveLength(3);
      expect(responseBody[0].score).toBe(15); // skills + budget
      expect(responseBody[1].score).toBe(10); // só skills
      expect(responseBody[2].score).toBe(5); // só budget (skills não match)
    });

    test("With non-existent offer", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/offers/00000000-0000-0000-0000-000000000000/matches`,
      );

      expect(response.status).toBe(404);
    });
  });
});
