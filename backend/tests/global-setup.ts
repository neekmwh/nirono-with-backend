import postgres from "postgres";
import { runMigrations } from "../src/db/migrate.js";

export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@localhost:5432/nirono_test";
  const dbName = new URL(url).pathname.replace("/", "");
  // This setup DROPS the schema. Refuse to touch anything that isn't clearly a test database.
  if (!/test/i.test(dbName)) {
    throw new Error(`Refusing to run tests against database "${dbName}": its name must contain "test".`);
  }
  const conn = postgres(url, { max: 1, onnotice: () => {} });
  try {
    await conn.unsafe("drop schema if exists public cascade; drop schema if exists drizzle cascade; create schema public;");
  } finally {
    await conn.end();
  }
  await runMigrations(url);
}
