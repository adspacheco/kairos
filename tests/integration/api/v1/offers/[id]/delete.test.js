import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("DELETE /api/v1/offers/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-anon" });
      const user = await orchestrator.createUser();
      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
        {
          method: "DELETE",
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Deleting own offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-own" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["delete:offer"]);
      const session = await orchestrator.createSession(user);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
      });

      const deleteResponse = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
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
        `${webserver.origin}/api/v1/offers/${offer.id}`,
      );

      expect(getResponse.status).toBe(404);
    });

    test("Trying to delete another user's offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-delete-other" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user2);
      await orchestrator.addFeaturesToUser(user2, ["delete:offer"]);
      const session = await orchestrator.createSession(user2);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user1.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
        {
          method: "DELETE",
          headers: {
            Cookie: `session_id=${session.token}`,
          },
        },
      );

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ForbiddenError");
    });

    test("Deleting non-existent offer", async () => {
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["delete:offer"]);
      const session = await orchestrator.createSession(user);

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/00000000-0000-0000-0000-000000000000`,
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
