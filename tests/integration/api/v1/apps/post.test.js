import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("POST /api/v1/apps", () => {
  describe("Anonymous user", () => {
    test("Creating app without permission", async () => {
      const response = await fetch(`${webserver.origin}/api/v1/apps`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          slug: "test-app",
          name: "Test App",
          offer_schema: { type: "object", properties: {} },
          demand_schema: { type: "object", properties: {} },
        }),
      });

      expect(response.status).toBe(403);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ForbiddenError",
        message: "Você não possui permissão para executar esta ação.",
        action: 'Verifique se o seu usuário possui a feature "create:app"',
        status_code: 403,
      });
    });
  });

  describe("User with create:app permission", () => {
    test("With valid data", async () => {
      const adminUser = await orchestrator.createUser();
      await orchestrator.activateUser(adminUser);
      await orchestrator.addFeaturesToUser(adminUser, ["create:app"]);
      const sessionObject = await orchestrator.createSession(adminUser);

      const response = await fetch(`${webserver.origin}/api/v1/apps`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          slug: "ecommerce",
          name: "E-commerce Marketplace",
          description: "Marketplace de produtos",
          offer_schema: {
            type: "object",
            properties: {
              product_name: { type: "string" },
              price: { type: "number" },
            },
          },
          demand_schema: {
            type: "object",
            properties: {
              search_query: { type: "string" },
              max_price: { type: "number" },
            },
          },
          matching_rules: [
            {
              offer_field: "price",
              demand_field: "max_price",
              operation: "less_than_or_equal",
              weight: 10,
            },
          ],
          config: {
            require_escrow: true,
          },
        }),
      });

      expect(response.status).toBe(201);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.slug).toBe("ecommerce");
      expect(responseBody.name).toBe("E-commerce Marketplace");
      expect(responseBody.description).toBe("Marketplace de produtos");
      expect(responseBody.is_active).toBe(true);
      expect(responseBody.offer_schema).toEqual({
        type: "object",
        properties: {
          product_name: { type: "string" },
          price: { type: "number" },
        },
      });
      expect(responseBody.matching_rules).toHaveLength(1);
      expect(responseBody.config.require_escrow).toBe(true);
    });

    test("With duplicated slug", async () => {
      const adminUser = await orchestrator.createUser();
      await orchestrator.activateUser(adminUser);
      await orchestrator.addFeaturesToUser(adminUser, ["create:app"]);
      const sessionObject = await orchestrator.createSession(adminUser);

      await orchestrator.createApp({ slug: "duplicate-slug" });

      const response = await fetch(`${webserver.origin}/api/v1/apps`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `session_id=${sessionObject.token}`,
        },
        body: JSON.stringify({
          slug: "duplicate-slug",
          name: "Another App",
          offer_schema: { type: "object", properties: {} },
          demand_schema: { type: "object", properties: {} },
        }),
      });

      expect(response.status).toBe(400);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "ValidationError",
        message: "O slug informado já está sendo utilizado.",
        action: "Utilize outro slug para criar o app.",
        status_code: 400,
      });
    });
  });
});
