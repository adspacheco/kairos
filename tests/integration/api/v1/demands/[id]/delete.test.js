import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/demands/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-anon-d" });
      const user = await orchestrator.createUser();
      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "DELETE",
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Deleting own demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-own-d" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["delete:demand"]);
      const session = await orchestrator.createSession(user);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user.id,
      });

      const deleteResponse = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "DELETE",
          headers: {
            Cookie: `session_id=${session.token}`,
          },
        },
      );

      expect(deleteResponse.status).toBe(204);

      // Verifica que foi deletada
      const getResponse = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
      );

      expect(getResponse.status).toBe(404);
    });

    test("Trying to delete another user's demand", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-other-d" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user2);
      await orchestrator.addFeaturesToUser(user2, ["delete:demand"]);
      const session = await orchestrator.createSession(user2);

      const demand = await orchestrator.createDemand({
        app_id: app.id,
        user_id: user1.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/${demand.id}`,
        {
          method: "DELETE",
          headers: {
            Cookie: `session_id=${session.token}`,
          },
        },
      );

      expect(response.status).toBe(403);
      expect((await response.json()).name).toBe("ForbiddenError");
    });

    test("Deleting non-existent demand", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["delete:demand"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(
        `${webserver.origin}/api/v1/demands/00000000-0000-0000-0000-000000000000`,
        {
          method: "DELETE",
          headers: {
            Cookie: `session_id=${session.token}`,
          },
        },
      );

      expect(response.status).toBe(404);
    });
  });
});
