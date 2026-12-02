export function databaseCredentials(env = process.env) {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = env;
  if (!DB_USER || !DB_PASSWORD || !DB_NAME) {
    throw new Error("Set DB_USER, DB_PASSWORD, and DB_NAME.");
  }

  const port = Number(DB_PORT || 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("DB_PORT must be a valid TCP port.");
  }

  return {
    host: DB_HOST || "127.0.0.1",
    port,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
  };
}
