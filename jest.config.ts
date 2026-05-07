export default {
  preset: "ts-jest",
  testEnvironment: "node",
  transform: {
    "^.+\\.ts?$": "ts-jest",
  },
  modulePathIgnorePatterns: ["<rootDir>/dist/"],
  testMatch: ["**/*.test.ts"],
};
