import { config } from "dotenv";

let cachedTestDatabaseUrl: string | undefined;

export function loadTestDatabaseUrl() {
  if (cachedTestDatabaseUrl) return cachedTestDatabaseUrl;

  config({ path: ".env.test", quiet: true });
  const testDatabaseUrl = process.env.TEST_DATABASE_URL;

  if (!testDatabaseUrl) {
    throw new Error(
      "TEST_DATABASE_URL is required. Copy .env.test.example to .env.test.",
    );
  }

  config({ path: ".env", quiet: true });
  const developmentDatabaseUrl = process.env.DATABASE_URL;
  const parsedTestUrl = parseDatabaseUrl(testDatabaseUrl);
  const databaseName = decodeURIComponent(
    parsedTestUrl.pathname.replace(/^\//, ""),
  );

  if (!databaseName.endsWith("_test")) {
    throw new Error(
      `Refusing to run booking tests: database "${databaseName}" must end in "_test".`,
    );
  }

  if (
    developmentDatabaseUrl &&
    normalizeDatabaseUrl(developmentDatabaseUrl) ===
      normalizeDatabaseUrl(testDatabaseUrl)
  ) {
    throw new Error(
      "Refusing to run booking tests: TEST_DATABASE_URL matches DATABASE_URL.",
    );
  }

  cachedTestDatabaseUrl = testDatabaseUrl;
  return testDatabaseUrl;
}

function parseDatabaseUrl(value: string) {
  try {
    return new URL(value);
  } catch {
    throw new Error("TEST_DATABASE_URL must be a valid PostgreSQL URL.");
  }
}

function normalizeDatabaseUrl(value: string) {
  const parsed = parseDatabaseUrl(value);
  parsed.password = "";
  return parsed.toString();
}
