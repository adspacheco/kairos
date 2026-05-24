import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/demands/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-anon-d" });
      const user = await orchestrator.createUser();
      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "open" }),
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Updating own demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-own-d" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["update:demand"]);
      const session = await orchestrator.createSession(user);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Título Original" },
        status: "draft",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            data: { title: "Título Atualizado", budget_max: 10000 },
            status: "open",
          }),
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.data.title).toBe("Título Atualizado");
      expect(responseBody.data.budget_max).toBe(10000);
      expect(responseBody.status).toBe("open");
    });

    test("Trying to update another user's demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-other-d" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user2);
      await orchestrator.addFeaturesToUser(user2, ["update:demand"]);
      const session = await orchestrator.createSession(user2);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user1.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "open" }),
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });

    test("With invalid status", async () => {
      const app = await orchestrator.createApp({
        slug: "gigs-patch-invalid-d",
      });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["update:demand"]);
      const session = await orchestrator.createSession(user);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "invalid_status" }),
        },
      );

      expect(response.status).toBe(400);
      expect((await response.json()).name).toBe("ValidationError");
    });
  });
});
