import { spawnSync } from "node:child_process";

import { loadTestDatabaseUrl } from "@/tests/setup/test-database-url";

export function setup() {
  const testDatabaseUrl = loadTestDatabaseUrl();
  const npmExecutable = process.platform === "win32" ? "npm.cmd" : "npm";
  const migration = spawnSync(
    npmExecutable,
    ["exec", "prisma", "migrate", "deploy"],
    {
      cwd: process.cwd(),
      env: {
        ...process.env,
        DATABASE_URL: testDatabaseUrl,
      },
      shell: process.platform === "win32",
      stdio: "inherit",
    },
  );

  if (migration.status !== 0) {
    throw new Error("Failed to apply Prisma migrations to the test database.");
  }
}
