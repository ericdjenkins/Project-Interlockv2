import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createConnection } from "mysql2/promise";
import { databaseCredentials } from "../db/config.mjs";

async function importInterestList(dumpPath) {
  const source = new DatabaseSync(":memory:");
  try {
    source.exec(readFileSync(dumpPath, "utf8"));
    const submissions = source.prepare(
      "SELECT id, role, name, email, organization, involvement, created_at FROM interest_submissions ORDER BY id",
    );
    submissions.setReadBigInts(true);

    const connection = await createConnection({ ...databaseCredentials(), charset: "utf8mb4" });
    try {
      await connection.query("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ");
      await connection.beginTransaction();

      const [existing] = await connection.query(
        "SELECT id FROM interest_submissions ORDER BY id LIMIT 1 FOR UPDATE",
      );
      if (existing.length > 0) {
        await connection.rollback();
        console.error("Import skipped because the MySQL interest list already contains records.");
        return false;
      }

      let count = 0;
      for (const row of submissions.iterate()) {
        await connection.execute(
          `INSERT INTO interest_submissions
            (id, role, name, email, organization, involvement, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [row.id.toString(), row.role, row.name, row.email, row.organization, row.involvement, row.created_at],
        );
        count += 1;
      }

      await connection.commit();
      console.log(`Imported ${count} interest submissions into MySQL.`);
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      await connection.end();
    }
  } finally {
    source.close();
  }
}

const [dumpPath] = process.argv.slice(2);
if (!dumpPath) {
  console.error("Usage: npm run db:import-d1 -- /secure/path/interest.d1-export.sql");
  process.exitCode = 1;
} else {
  try {
    if (!await importInterestList(dumpPath)) process.exitCode = 1;
  } catch (error) {
    // SQL and raw driver errors may contain names or contact information.
    console.error("Import failed.", error.code ?? "Check the MySQL settings and D1 export.");
    process.exitCode = 1;
  }
}
