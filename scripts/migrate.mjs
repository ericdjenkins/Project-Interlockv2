import { fileURLToPath } from "node:url";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { createConnection } from "mysql2/promise";
import { databaseCredentials } from "../db/config.mjs";

const connection = await createConnection(databaseCredentials());
try {
  await migrate(drizzle(connection), {
    migrationsFolder: fileURLToPath(new URL("../drizzle/", import.meta.url)),
  });
  console.log("MySQL schema is up to date.");
} finally {
  await connection.end();
}
