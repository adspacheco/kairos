import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/apps", () => {
  describe("Anonymous user", () => {
    test("With no apps in database", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/apps`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toEqual([]);
    });

    test("With apps in database", async () => {
      await orchestrator.createApp({
        slug: "gigs",
        name: "Freelancer Marketplace",
      });

      await orchestrator.createApp({
        slug: "tutoring",
        name: "Tutoring Platform",
      });

      const response = await fetch(`${webserver.origin}/api/v1/apps`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody).toHaveLength(2);
      expect(responseBody[0].name).toBe("Freelancer Marketplace");
      expect(responseBody[1].name).toBe("Tutoring Platform");
    });
  });
});
