import { version as uuidVersion } from "uuid";
import orchestrator from "tests/orchestrator.js";
import webserver from "infra/webserver";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
  await orchestrator.clearDatabase();
  await orchestrator.runPendingMigrations();
});

describe("GET /api/v1/apps/[slug]", () => {
  describe("Anonymous user", () => {
    test("With valid slug", async () => {
      await orchestrator.createApp({
        slug: "gigs",
        name: "Freelancer Marketplace",
        description: "Conecta freelancers com clientes",
        offer_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            skills: { type: "array", items: { type: "string" } },
          },
        },
        demand_schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            required_skills: { type: "array", items: { type: "string" } },
          },
        },
        matching_rules: [
          {
            offer_field: "skills",
            demand_field: "required_skills",
            operation: "array_intersects",
            weight: 10,
          },
        ],
        config: { require_escrow: true },
      });

      const response = await fetch(`${webserver.origin}/api/v1/apps/gigs`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(uuidVersion(responseBody.id)).toBe(4);
      expect(responseBody.slug).toBe("gigs");
      expect(responseBody.name).toBe("Freelancer Marketplace");
      expect(responseBody.description).toBe("Conecta freelancers com clientes");
      expect(responseBody.is_active).toBe(true);
      expect(responseBody.offer_schema.properties.skills.type).toBe("array");
      expect(responseBody.matching_rules).toHaveLength(1);
      expect(responseBody.config.require_escrow).toBe(true);
    });

    test("With slug case-insensitive", async () => {
      await orchestrator.createApp({
        slug: "tutoring",
        name: "Tutoring Platform",
      });

      const response = await fetch(`${webserver.origin}/api/v1/apps/TUTORING`);

      expect(response.status).toBe(200);

      const responseBody = await response.json();

      expect(responseBody.slug).toBe("tutoring");
    });

    test("With non-existent slug", async () => {
      const response = await fetch(
        `${webserver.origin}/api/v1/apps/non-existent`,
      );

      expect(response.status).toBe(404);

      const responseBody = await response.json();

      expect(responseBody).toEqual({
        name: "NotFoundError",
        message: "O app informado não foi encontrado no sistema.",
        action: "Verifique se o slug está correto.",
        status_code: 404,
      });
    });
  });
});
