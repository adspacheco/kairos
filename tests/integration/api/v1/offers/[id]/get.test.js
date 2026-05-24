import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/offers/[id]", () => {
  describe("Anonymous user", () => {
    test("With valid id", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-get-id" });
      const user = await orchestrator.createUser();
      const createdOffer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Desenvolvedor React", skills: ["react", "typescript"] },
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${createdOffer.id}`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.app_id).toBe(app.id);
      expect(responseBody.user_id).toBe(user.id);
      expect(responseBody.data.title).toBe("Desenvolvedor React");
      expect(responseBody.data.skills).toEqual(["react", "typescript"]);
      expect(responseBody.status).toBe("active");
    });

    test("With non-existent id", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/offers/00000000-0000-0000-0000-000000000000`,
      );

      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("NotFoundError");
    });
  });
});
