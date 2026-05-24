import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/users/[username]", () => {
  describe("Anonymous user", () => {
    test("With exact case match", async () => {
      await orchestrator.createUser({
        username: "MesmoCase",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/users/MesmoCase`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.id).toBeDefined();
      expect(responseBody.username).toBe("MesmoCase");
      expect(responseBody.features).toEqual(["read:activation_token"]);
      expect(responseBody.reputation_score).toBeNull();
      expect(responseBody.reputation_count).toBe(0);
      expect(responseBody.created_at).toBeDefined();
      expect(responseBody.updated_at).toBeDefined();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
    });

    test("With case mismatch", async () => {
      await orchestrator.createUser({
        username: "CaseDiferente",
      });

      const response = await fetch(
        `${webserver.origin}/api/v1/users/casediferente`,
      );

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.id).toBeDefined();
      expect(responseBody.username).toBe("CaseDiferente");
      expect(responseBody.features).toEqual(["read:activation_token"]);
      expect(responseBody.reputation_score).toBeNull();
      expect(responseBody.reputation_count).toBe(0);
      expect(responseBody.created_at).toBeDefined();
      expect(responseBody.updated_at).toBeDefined();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(Date.parse(responseBody.created_at)).not.toBeNaN();
      expect(Date.parse(responseBody.updated_at)).not.toBeNaN();
    });

    test("With nonexistent username", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/users/UsuarioInexistente`,
      );

      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O username informado não foi encontrado no sistema.",
        action: "Verifique se o username está digitado corretamente.",
        status_code: 404,
      });
    });
  });
});
