exports.up = (pgm) => {
  pgm.createTable("matches", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    offer_id: {
      type: "uuid",
      notNull: true,
    },
    demand_id: {
      type: "uuid",
      notNull: true,
    },
    proposer_id: {
      type: "uuid",
      notNull: true,
    },
    status: {
      type: "varchar(20)",
      notNull: true,
      default: "pending",
    },
    score: {
      type: "integer",
      notNull: true,
      default: 0,
    },
    message: {
      type: "text",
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

  pgm.createIndex("matches", "offer_id");
  pgm.createIndex("matches", "demand_id");
  pgm.createIndex("matches", "proposer_id");
  pgm.createIndex("matches", "status");
  pgm.createIndex("matches", ["offer_id", "demand_id"], { unique: true });
};

exports.down = false;
