import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/demands/[id]/matches", () => {
  describe("Anonymous user", () => {
    test("With compatible offers", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-match-compat",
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

      // Oferta compatível (skills match + rate ok)
      await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: {
          title: "Dev Full Stack",
          skills: ["react", "node"],
          hourly_rate: 100,
        },
        status: "active",
      });

      // Oferta parcialmente compatível (só skills match)
      await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: {
          title: "Dev Senior",
          skills: ["react", "typescript"],
          hourly_rate: 200,
        },
        status: "active",
      });

      // Oferta parcialmente compatível (só rate ok, skills não match)
      await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: {
          title: "Designer",
          skills: ["figma", "photoshop"],
          hourly_rate: 80,
        },
        status: "active",
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: {
          title: "Preciso de Dev React",
          required_skills: ["react", "node"],
          budget_max: 150,
        },
        status: "open",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      // 3 ofertas com score > 0
      expect(responseBody).toHaveLength(3);

      // Ordenado por score (maior primeiro)
      expect(responseBody[0].score).toBe(15); // 10 (skills) + 5 (rate)
      expect(responseBody[1].score).toBe(10); // só skills (rate muito alto)
      expect(responseBody[2].score).toBe(5); // só rate (skills não match)
    });

    test("With no compatible offers", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-no-compat",
        matching_rules: [
          {
            offer_field: "category",
            demand_field: "category",
            operation: "equals",
            weight: 10,
          },
        ],
      });

      const offerUser = await orchestrator.createUser();
      const demandUser = await orchestrator.createUser();

      await orchestrator.createOffer({
        app_id: app.id,
        user_id: offerUser.id,
        data: { category: "design" },
        status: "active",
      });

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: demandUser.id,
        data: { category: "development" },
        status: "open",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}/matches`,
      );

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });

    test("With non-existent demand", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/demands/00000000-0000-0000-0000-000000000000/matches`,
      );

      expect(response.status).toBe(404);
    });
  });
});
