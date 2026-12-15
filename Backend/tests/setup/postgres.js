
import { createPool } from "../../src/db/pool.js";
import { migrate } from "../../src/db/migrate.js";

export async function resetTestDb() {
  if (process.env.NODE_ENV !== "test") {
    throw new Error("Database reset is allowed only in test mode");
  }

  const url =
    process.env.TEST_DATABASE_URL ??
    "postgres://users:users@127.0.0.1:5432/users_api_test";

  // Safety check: never reset the development database.
  if (!url.includes("users_api_test")) {
    throw new Error("Refusing to reset a non-test database");
  }

  const pool = createPool(url);

  try {
    await pool.query(
      "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
    );

    await migrate(pool);

    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

