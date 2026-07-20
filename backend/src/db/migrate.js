import { pool } from "../../db/connection.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIGRATIONS_DIR = path.join(__dirname, "../../db/migrations");

async function ensureMigrationTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function getAppliedMigrations() {
  const result = await pool.query(
    "SELECT name FROM schema_migrations ORDER BY name",
  );
  return result.rows.map((row) => row.name);
}

async function applyMigration(filename) {
  const filePath = path.join(MIGRATIONS_DIR, filename);
  const sql = fs.readFileSync(filePath, "utf8");

  await pool.query("BEGIN");
  try {
    await pool.query(sql);
    await pool.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
      filename,
    ]);
    await pool.query("COMMIT");
    console.log(`✅ Applied migration: ${filename}`);
  } catch (error) {
    await pool.query("ROLLBACK");
    console.error(`❌ Failed to apply migration: ${filename}`);
    throw error;
  }
}

export async function runMigrations() {
  console.log("🔧 Running database migrations...");

  await ensureMigrationTable();
  const applied = await getAppliedMigrations();

  const files = fs
    .readdirSync(MIGRATIONS_DIR)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  let count = 0;
  for (const file of files) {
    if (!applied.includes(file)) {
      await applyMigration(file);
      count++;
    }
  }

  if (count === 0) {
    console.log("✅ All migrations are already applied!");
  } else {
    console.log(`✅ Applied ${count} migrations successfully!`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("❌ Migration failed:", error);
      process.exit(1);
    });
}
