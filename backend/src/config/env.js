/**
 * Environment variable validation.
 * Called once at startup — exits the process immediately if a required
 * variable is missing so the server never starts in a broken state.
 */

const CORE_REQUIRED = [
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const DB_REQUIRED = [
  "DB_HOST",
  "DB_PORT",
  "DB_NAME",
  "DB_USER",
  "DB_PASSWORD",
];

const missing = [];

// Check core required variables
CORE_REQUIRED.forEach((key) => {
  if (!process.env[key]) missing.push(key);
});

// Check database variables: either DATABASE_URL is provided, or all individual DB_* vars must be present
if (!process.env.DATABASE_URL) {
  DB_REQUIRED.forEach((key) => {
    if (!process.env[key]) missing.push(key);
  });
}

if (missing.length > 0) {
  console.error(
    `[env] FATAL: The following required environment variables are not set:\n` +
      missing.map((k) => `  - ${k}`).join("\n") +
      `\n\nCopy backend/.env.example to backend/.env and fill in all values.`,
  );
  process.exit(1);
}

// Warn (don't crash) for optional but important variables in dev, but enforce in prod
if (!process.env.FRONTEND_URL) {
  if (process.env.NODE_ENV === "production") {
    console.error("[env] FATAL: FRONTEND_URL must be set in production for CORS to work.");
    process.exit(1);
  } else {
    console.warn(
      "[env] WARNING: FRONTEND_URL is not set. Defaulting CORS to http://localhost:5173",
    );
  }
}
