exports.up = (pgm) => {
  pgm.createTable("offers", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },

    app_id: {
      type: "uuid",
      notNull: true,
      references: "apps",
      onDelete: "CASCADE",
    },

    user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },

    // Dados da oferta - validado contra app.offer_schema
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

  pgm.createIndex("offers", "app_id");
  pgm.createIndex("offers", "user_id");
  pgm.createIndex("offers", "status");
  pgm.createIndex("offers", "data", { method: "gin" });
};

exports.down = false;
