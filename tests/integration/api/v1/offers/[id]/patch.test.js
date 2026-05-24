import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("PATCH /api/v1/offers/[id]", () => {
  describe("Anonymous user", () => {
    test("Without authentication", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-anon" });
      const user = await orchestrator.createUser();
      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "active" }),
        },
      );

      expect(response.status).toBe(403);
    });
  });

  describe("Authenticated user", () => {
    test("Updating own offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-own" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["update:offer"]);
      const session = await orchestrator.createSession(user);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
        data: { title: "Título Original" },
        status: "draft",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({
            data: { title: "Título Atualizado", skills: ["react"] },
            status: "active",
          }),
        },
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.data.title).toBe("Título Atualizado");
      expect(responseBody.data.skills).toEqual(["react"]);
      expect(responseBody.status).toBe("active");
    });

    test("Trying to update another user's offer", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-other" });
      const user1 = await orchestrator.createUser();
      const user2 = await orchestrator.createUser();
      await orchestrator.activateUser(user2);
      await orchestrator.addFeaturesToUser(user2, ["update:offer"]);
      const session = await orchestrator.createSession(user2);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user1.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Cookie: `session_id=${session.token}`,
          },
          body: JSON.stringify({ status: "active" }),
        },
      );

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ForbiddenError");
    });

    test("With invalid status", async () => {
      const app = await orchestrator.createApp({ slug: "gigs-patch-invalid" });
      const user = await orchestrator.createUser();
      await orchestrator.activateUser(user);
      await orchestrator.addFeaturesToUser(user, ["update:offer"]);
      const session = await orchestrator.createSession(user);

      const offer = await orchestrator.createOffer({
        app_id: app.id,
        user_id: user.id,
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/offers/${offer.id}`,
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

      const responseBody = await response.json();

      expect(responseBody.name).toBe("ValidationError");
    });
  });
});
