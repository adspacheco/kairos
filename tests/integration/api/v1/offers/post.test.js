import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/offers", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          app_id: "any-id",
          data: { title: "Test" },
        }),
      });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ForbiddenError");
    });
  });

  describe("Authenticated user", () => {
    test("With valid data", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-post" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:offer"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: {
            title: "Desenvolvedor Full Stack",
            skills: ["react", "node"],
            hourly_rate: 150,
          },
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.app_id).toBe(app.id);
      expect(responseBody.user_id).toBe(user.id);
      expect(responseBody.data.title).toBe("Desenvolvedor Full Stack");
      expect(responseBody.data.skills).toEqual(["react", "node"]);
      expect(responseBody.status).toBe("draft");
    });

    test("With custom status", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-status" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:offer"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: { title: "Oferta Ativa" },
          status: "active",
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(responseBody.status).toBe("active");
    });

    test("With invalid status", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-invalid" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:offer"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          data: { title: "Oferta" },
          status: "invalid_status",
        }),
      });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ValidationError");
    });

    test("With non-existent app_id", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["create:offer"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: "00000000-0000-0000-0000-000000000000",
          data: { title: "Oferta" },
        }),
      });

      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("NotFoundError");
    });

    test("Trying to create offer for another user", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-other" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user1);
      await orchestrator.addFeaturesToUser(user1, ["create:offer"]);
      const session = await orchestrator.createSession(user1);

      const response = await fetch(`${webserver.origin}/api/v1/offers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${session.token}`,
        },
        body: JSON.stringify({
          app_id: app.id,
          user_id: user2.id,
          data: { title: "Oferta" },
        }),
      });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ForbiddenError");
    });
  });
});
