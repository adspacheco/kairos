exports.up = (pgm) => {
  pgm.dropConstraint("offers", "offers_app_id_fkey");
  pgm.dropConstraint("offers", "offers_user_id_fkey");
};

exports.down = false;
