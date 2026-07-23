import "dotenv/config";

import { randomBytes, randomUUID, scrypt as scryptCallback } from "crypto";
import { promisify } from "util";
import pg from "pg";

const scrypt = promisify(scryptCallback);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const users = [
  { username: "parent1", displayName: "Parent 1", role: "PARENT" },
  { username: "parent2", displayName: "Parent 2", role: "PARENT" },
  { username: "parent3", displayName: "Parent 3", role: "PARENT" },
  { username: "teacher1", displayName: "Teacher 1", role: "TEACHER" },
  { username: "teacher2", displayName: "Teacher 2", role: "TEACHER" },
  { username: "teacher3", displayName: "Teacher 3", role: "TEACHER" },
];

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

try {
  for (const user of users) {
    const password = await hashPassword(user.username);
    await pool.query(
      `INSERT INTO "User" ("id", "username", "displayName", "password", "role", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5::"Role", NOW(), NOW())
       ON CONFLICT ("username") DO UPDATE SET
         "displayName" = EXCLUDED."displayName",
         "password" = EXCLUDED."password",
         "role" = EXCLUDED."role",
         "updatedAt" = NOW()`,
      [randomUUID(), user.username, user.displayName, password, user.role],
    );
  }

  console.log(`Seeded ${users.length} users.`);
} finally {
  await pool.end();
}

