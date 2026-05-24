import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/demands", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          app_id: "any-id",
          data: { title: "Test" },
        }),
      });

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });
  });

  describe("Authenticated user", () => {
    test("With valid data", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-post-demand" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:demand"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: {
            title: "Preciso de Dev Full Stack",
            required_skills: ["react", "node"],
            budget_max: 5000,
          },
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.app_id).toBe(app.id);
      expect(responseBody.user_id).toBe(user.id);
      expect(responseBody.data.title).toBe("Preciso de Dev Full Stack");
      expect(responseBody.status).toBe("draft");
    });

    test("With expires_at", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-expires" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:demand"]);
      const session = await orchestrator.createSession(user);

      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 dias

      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: { title: "Demanda com prazo" },
          expires_at: expiresAt.toISOString(),
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();
      expect(responseBody.expires_at).not.toBeNull();
    });

    test("With invalid status", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-invalid-demand" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:demand"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: { title: "Demanda" },
          status: "invalid_status",
        }),
      });

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });

    test("With non-existent app_id", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:demand"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: "00000000-0000-0000-0000-000000000000",
          data: { title: "Demanda" },
        }),
      });

      expect(response.status).toBe(404);
      expect((await response.json()).name).toBe("NotFoundError");
    });

    test("Trying to create demand for another user", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-other-demand" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      await orchestrator.addFeaturesToUser(user1, ["create:demand"]);
      const session = await orchestrator.createSession(user1);

      const response = await fetch(`${webserver.origin}/api/v1/demands`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          user_id: user2.id,
          data: { title: "Demanda" },
        }),
      });

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });
  });
});
