import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["tests/**/*.test.ts"],
    // Tests use a fresh in-memory database. To test against a real Postgres server,
    // set TEST_DATABASE_URL to an EMPTY database. Never point it at the live one.
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "", PGLITE_DIR: "memory://" },
    testTimeout: 30_000,
    hookTimeout: 60_000, // starting the in-memory database can be slow
  },
});
