import pg from "pg";

const { Pool } = pg;

/**
 * DB_SSL controls SSL behaviour:
 *   - "false" or unset  → no SSL (local development)
 *   - "true"            → SSL with certificate verification (Render, Railway)
 *   - "no-verify"       → SSL without cert verification (some managed providers)
 *
 * Cloud providers (Neon, Supabase, Railway, Render) typically require SSL.
 * Set DB_SSL=true in production.
 */
function getSslConfig() {
  const val = process.env.DB_SSL;
  if (!val || val === "false") return false;
  if (val === "no-verify") return { rejectUnauthorized: false };
  return true; // "true" — full verification
}

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: getSslConfig(),
    }
  : {
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: process.env.DB_NAME,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT),
      ssl: getSslConfig(),
    };

export const pool = new Pool(poolConfig);
