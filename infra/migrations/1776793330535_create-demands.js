exports.up = (pgm) => {
  pgm.createTable("demands", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    app_id: {
      type: "uuid",
      notNull: true,
    },

    user_id: {
      type: "uuid",
      notNull: true,
    },

    // Dados da demanda - validado contra app.demand_schema
    data: {
      type: "jsonb",
      notNull: true,
    },

    status: {
      type: "varchar(20)",
      notNull: true,
      default: "draft",
    },

    // Dados extras (não validados)
    metadata: {
      type: "jsonb",
      notNull: true,
      default: "{}",
    },

    expires_at: {
      type: "timestamptz",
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

  pgm.createIndex("demands", "app_id");
  pgm.createIndex("demands", "user_id");
  pgm.createIndex("demands", "status");
  pgm.createIndex("demands", "data", { method: "gin" });
};

exports.down = false;
