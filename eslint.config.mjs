import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const dataBoundaryRules = {
  "no-restricted-imports": [
    "error",
    {
      patterns: [
        {
          group: [
            "@/infrastructure/database/*",
            "@/generated/prisma/*",
          ],
          message:
            "Database access belongs in feature repository modules.",
        },
      ],
    },
  ],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: [
      "app/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "features/**/controllers/**/*.{ts,tsx}",
      "features/**/hooks/**/*.{ts,tsx}",
      "features/**/services/**/*.{ts,tsx}",
      "features/**/views/**/*.{ts,tsx}",
      "shared/**/*.{ts,tsx}",
    ],
    rules: dataBoundaryRules,
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    ".refactor/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
