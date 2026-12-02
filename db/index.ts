import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";
import { databaseCredentials } from "./config.mjs";
import * as schema from "./schema";

function connect() {
  const pool = createPool({
    ...databaseCredentials(),
    charset: "utf8mb4",
    connectionLimit: 5,
    queueLimit: 20,
  });

  return drizzle({ client: pool, schema, mode: "default" });
}

let database: ReturnType<typeof connect> | undefined;

export function getDb() {
  database ??= connect();
  return database;
}
