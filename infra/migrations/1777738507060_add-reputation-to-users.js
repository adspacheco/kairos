exports.up = (pgm) => {
  pgm.addColumns("users", {
    reputation_score: {
      type: "decimal(3,2)",
      default: null,
    },
    reputation_count: {
      type: "integer",
      notNull: true,
      default: 0,
    },
  });
};

exports.down = false;
