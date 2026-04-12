// flat config — the new eslint standard since v9
const js = require("@eslint/js");
const tseslint = require("typescript-eslint");

module.exports = [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/**/*.ts", "tests/**/*.ts"],
    rules: {
      // allow _prefixed vars to be unused — handy for express middleware sigs
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      // any is a last resort but not an error for a project this size
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // ignore build output and generated files
    ignores: ["dist/**", "node_modules/**", "coverage/**", "prisma/migrations/**"],
  },
];
