exports.up = (pgm) => {
  pgm.createTable("apps", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    slug: {
      type: "varchar(50)",
      notNull: true,
      unique: true,
    },

    name: {
      type: "varchar(100)",
      notNull: true,
    },

    description: {
      type: "text",
    },

    // JSON Schema para validar offers
    offer_schema: {
      type: "jsonb",
      notNull: true,
    },

    // JSON Schema para validar demands
    demand_schema: {
      type: "jsonb",
      notNull: true,
    },

    // Regras de matching configuráveis
    matching_rules: {
      type: "jsonb",
      notNull: true,
      default: "[]",
    },

    // Configurações extras (escrow, reviews, etc)
    config: {
      type: "jsonb",
      notNull: true,
      default: "{}",
    },

    is_active: {
      type: "boolean",
      notNull: true,
      default: true,
    },

    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },

    updated_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  pgm.createIndex("apps", "slug");
  pgm.createIndex("apps", "is_active");
};

exports.down = false;
