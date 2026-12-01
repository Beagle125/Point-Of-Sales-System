import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";

async function runMigrations() {
  console.log("Migration start...")
  const connection = await mysql.createConnection(process.env.DATABASE_URL!);
  try {
    const db = drizzle(connection);
    console.log("Connection made!")
    await migrate(db, {
      migrationsFolder: process.env.DRIZZLE_MIGRATIONS_DIR || "./drizzle",
    });
    console.log("Migration finished!")
  } finally {
    await connection.end();
    console.log("Connection ended!")
  }
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});