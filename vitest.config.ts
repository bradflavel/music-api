import { defineConfig } from "vitest/config";
import { config } from "dotenv";

// load .env.test so credentials stay out of source control
config({ path: ".env.test" });

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      NODE_ENV: "test",
      PORT: process.env.PORT || "3001",
      DATABASE_URL: process.env.DATABASE_URL || "",
      JWT_SECRET: process.env.JWT_SECRET || "",
      JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "",
    },
    setupFiles: ["./tests/setup.ts"],
    // run test files one at a time since they share a database
    fileParallelism: false,
  },
});
