/**
 * Environment variable validation.
 * Called once at startup — exits the process immediately if a required
 * variable is missing so the server never starts in a broken state.
 */

const REQUIRED = [
  "DB_HOST",
  "DB_PORT",
  "DB_NAME",
  "DB_USER",
  "DB_PASSWORD",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
];

const missing = REQUIRED.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(
    `[env] FATAL: The following required environment variables are not set:\n` +
      missing.map((k) => `  - ${k}`).join("\n") +
      `\n\nCopy backend/.env.example to backend/.env and fill in all values.`,
  );
  process.exit(1);
}

// Warn (don't crash) for optional but important variables
if (!process.env.FRONTEND_URL) {
  console.warn(
    "[env] WARNING: FRONTEND_URL is not set. Defaulting CORS to http://localhost:5173",
  );
}
