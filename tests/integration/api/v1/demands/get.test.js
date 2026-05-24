import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/demands", () => {
  describe("Anonymous user", () => {
    test("With no demands in database", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/demands`);

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual([]);
    });

    test("With demands in database", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-demands" });
      const user = await orchestrator.createUser();

      await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Preciso de Dev React" },
      });

      await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Preciso de Designer" },
      });

      const response = await fetch(`${webserver.origin}/api/v1/demands`);

      expect(response.status).toBe(200);
      expect(await response.json()).toHaveLength(2);
    });

    test("Filtering by app_id", async () => {
      const app1 = await orchestrator.createApp({ slug: "app1-demands" });
      const app2 = await orchestrator.createApp({ slug: "app2-demands" });
      const user = await orchestrator.createUser();

      await orchestrator.createDemand({
        app_id: app1.id,
        user_id: user.id,
        data: { title: "Demanda App 1" },
      });

      await orchestrator.createDemand({
        app_id: app2.id,
        user_id: user.id,
        data: { title: "Demanda App 2" },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands?app_id=${app1.id}`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].data.title).toBe("Demanda App 1");
    });

    test("Filtering by status", async () => {
      const app = await orchestrator.createApp({ slug: "app-status-demands" });
      const user = await orchestrator.createUser();

      await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Demanda Open" },
        status: "open",
      });

      await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Demanda Draft" },
        status: "draft",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands?status=draft`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();
      expect(responseBody).toHaveLength(1);
      expect(responseBody[0].data.title).toBe("Demanda Draft");
    });
  });
});
