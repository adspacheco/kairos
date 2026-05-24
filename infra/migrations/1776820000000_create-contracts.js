exports.up = (pgm) => {
  pgm.createTable("contracts", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    match_id: {
      type: "uuid",
      notNull: true,
      references: "matches",
      onDelete: "CASCADE",
    },
    offer_user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    demand_user_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "pending_funding",
    },
    escrow_status: {
      type: "varchar(20)",
      notNull: true,
      default: "pending",
    },
    terms: {
      type: "jsonb",
      notNull: true,
      default: "{}",
    },
    metadata: {
      type: "jsonb",
      notNull: true,
      default: "{}",
    },
    funded_at: {
      type: "timestamptz",
    },
    delivered_at: {
      type: "timestamptz",
    },
    completed_at: {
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

  pgm.createIndex("contracts", "match_id", { unique: true });
  pgm.createIndex("contracts", "offer_user_id");
  pgm.createIndex("contracts", "demand_user_id");
  pgm.createIndex("contracts", "status");
  pgm.createIndex("contracts", "escrow_status");
};

exports.down = false;
