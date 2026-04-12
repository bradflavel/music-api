import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    env: {
      PORT: "3001",
      NODE_ENV: "test",
      DATABASE_URL: "postgresql://postgres:Secure4133!@localhost:5432/music_api_test",
      JWT_SECRET: "test-jwt-secret-not-for-production",
      JWT_REFRESH_SECRET: "test-jwt-refresh-secret-not-for-production",
    },
    setupFiles: ["./tests/setup.ts"],
    // run test files one at a time since they share a database
    fileParallelism: false,
  },
});
