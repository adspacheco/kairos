import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/offers", () => {
  describe("Anonymous user", () => {
    test("With no offers in database", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/offers`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual([]);
    });

    test("With offers in database", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-test" });
      const user = await orchestrator.createUser();

      await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Desenvolvedor React" },
      });

      await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Designer UI/UX" },
      });

      const response = await fetch(`${webserver.origin}/api/v1/offers`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(2);
    });

    test("Filtering by app_id", async () => {
      const app1 = await orchestrator.createApp({ slug: "app1-filter" });
      const app2 = await orchestrator.createApp({ slug: "app2-filter" });
      const user = await orchestrator.createUser();

      await orchestrator.createOffer({
        app_id: app1.id,
        user_id: user.id,
        data: { title: "Oferta App 1" },
      });

      await orchestrator.createOffer({
        app_id: app2.id,
        user_id: user.id,
        data: { title: "Oferta App 2" },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers?app_id=${app1.id}`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].data.title).toBe("Oferta App 1");
    });

    test("Filtering by status", async () => {
      const app = await orchestrator.createApp({ slug: "app-status" });
      const user = await orchestrator.createUser();

      await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Oferta Ativa" },
        status: "active",
      });

      await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Oferta Draft" },
        status: "draft",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers?status=draft`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].data.title).toBe("Oferta Draft");
    });
  });
});
