import { sql } from "drizzle-orm";
import { bigint, datetime, mysqlTable, text } from "drizzle-orm/mysql-core";

export const interestSubmissions = mysqlTable("interest_submissions", {
  id: bigint("id", { mode: "bigint", unsigned: true }).autoincrement().primaryKey(),
  role: text("role").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  organization: text("organization").notNull().default(sql`('')`),
  involvement: text("involvement").notNull(),
  createdAt: datetime("created_at", { mode: "string" })
    .notNull()
    .default(sql`(UTC_TIMESTAMP())`),
});
