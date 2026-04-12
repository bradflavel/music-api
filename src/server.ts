import app from "./app";
import { config } from "./config/env";

// this is the only place we actually start the server
async function start() {
  const server = await app.listen(config.port);
  console.log(`Server running on port ${config.port}`);
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
