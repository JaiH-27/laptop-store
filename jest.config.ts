import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  testEnvironment: "jsdom",
  roots: ["<rootDir>/tests"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
    // PocketBase ships ESM by default, use its CommonJS build for Jest
    "^pocketbase$": "<rootDir>/node_modules/pocketbase/dist/pocketbase.cjs.js",
  },
  collectCoverageFrom: [
    "app/**/*.{ts,tsx}",
    "components/**/*.{ts,tsx}",
    "lib/**/*.{ts,tsx}",
    "!app/layout.tsx",
    "!lib/database.ts",
    "!lib/redis.ts",
  ],
};

export default createJestConfig(config);
