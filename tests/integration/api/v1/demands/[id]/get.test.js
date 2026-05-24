import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/demands/[id]", () => {
  describe("Anonymous user", () => {
    test("With valid id", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-demand-id" });
      const user = await orchestrator.createUser();
      const createdDemand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: {
          title: "Preciso de Dev React",
          required_skills: ["react", "typescript"],
        },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${createdDemand.id}`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.app_id).toBe(app.id);
      expect(responseBody.user_id).toBe(user.id);
      expect(responseBody.data.title).toBe("Preciso de Dev React");
      expect(responseBody.status).toBe("open");
    });

    test("With non-existent id", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/demands/00000000-0000-0000-0000-000000000000`,
      );

      expect(response.status).toBe(404);
      expect((await response.json()).name).toBe("NotFoundError");
    });
  });
});
