// Seed de desenvolvimento: cria usuarios de teste ja ativados.
// Executado automaticamente no `npm run dev` apos as migrations.
// Idempotente: nao duplica se os usuarios ja existirem.
require("dotenv").config({ path: ".env.development" });
const { Client } = require("pg");
const bcrypt = require("bcryptjs");

const FEATURES = [
  "create:session",
  "read:session",
  "read:user",
  "read:user:self",
  "update:user",
  "read:status",
  "create:app",
  "read:app",
  "update:app",
  "create:offer",
  "read:offer",
  "update:offer",
  "delete:offer",
  "create:demand",
  "read:demand",
  "update:demand",
  "delete:demand",
  "create:match",
  "read:match",
  "update:match",
  "create:contract",
  "read:contract",
  "update:contract",
  "create:review",
  "read:review",
];

const USERS = [
  { username: "ofertante", email: "ofertante@kairos.town" },
  { username: "demandante", email: "demandante@kairos.town" },
  { username: "usuario", email: "usuario@kairos.town" },
];

const PASSWORD = "kairos123";

async function seed() {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    database: process.env.POSTGRES_DB,
    password: process.env.POSTGRES_PASSWORD,
  });
  await client.connect();

  const hashedPassword = await bcrypt.hash(PASSWORD, 10);
  const featuresArray = `{${FEATURES.join(",")}}`;

  for (const user of USERS) {
    const result = await client.query(
      `INSERT INTO users (username, email, password, features)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING
       RETURNING username`,
      [user.username, user.email, hashedPassword, featuresArray],
    );

    if (result.rowCount > 0) {
      console.log(`  ✓ ${user.email}`);
    }
  }

  await client.end();
}

seed()
  .then(() => {
    console.log("🌱 Seed concluido\n");
  })
  .catch((err) => {
    console.error("Erro no seed:", err);
    process.exit(1);
  });
