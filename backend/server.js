import "dotenv/config";
import "./src/config/env.js";
import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[server] NODE_ENV=${process.env.NODE_ENV}`);
  console.log(`[server] Running on port ${PORT}`);
});
