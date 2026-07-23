import { loadTestDatabaseUrl } from "@/tests/setup/test-database-url";

process.env.DATABASE_URL = loadTestDatabaseUrl();
