import "dotenv/config";
import "./src/config/env.js";
import app from "./src/app.js";
import { runMigrations } from "./src/db/migrate.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await runMigrations();
    app.listen(PORT, () => {
      console.log(`[server] NODE_ENV=${process.env.NODE_ENV}`);
      console.log(`[server] Running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();
