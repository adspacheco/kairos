exports.up = (pgm) => {
  pgm.createTable("reviews", {
    id: {
      type: "uuid",
      primaryKey: true,
      default: pgm.func("gen_random_uuid()"),
    },
    contract_id: {
      type: "uuid",
      notNull: true,
      references: "contracts",
      onDelete: "CASCADE",
    },
    reviewer_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    reviewee_id: {
      type: "uuid",
      notNull: true,
      references: "users",
      onDelete: "CASCADE",
    },
    rating: {
      type: "integer",
      notNull: true,
    },
    comment: {
      type: "text",
    },
    created_at: {
      type: "timestamptz",
      notNull: true,
      default: pgm.func("timezone('utc', now())"),
    },
  });

  // Cada usuário só pode fazer UMA review por contrato
  pgm.createIndex("reviews", ["contract_id", "reviewer_id"], { unique: true });
  pgm.createIndex("reviews", "reviewee_id");
  pgm.createIndex("reviews", "reviewer_id");

  // Constraint para garantir rating entre 1 e 5
  pgm.addConstraint("reviews", "reviews_rating_check", {
    check: "rating >= 1 AND rating <= 5",
  });
};

exports.down = false;
