import "dotenv/config";

import { randomBytes, scrypt as scryptCallback } from "crypto";
import { promisify } from "util";
import pg from "pg";

const scrypt = promisify(scryptCallback);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const users = [
  { id: "seed-parent-1", username: "parent1", displayName: "Parent 1", role: "PARENT" },
  { id: "seed-parent-2", username: "parent2", displayName: "Parent 2", role: "PARENT" },
  { id: "seed-parent-3", username: "parent3", displayName: "Parent 3", role: "PARENT" },
  { id: "seed-teacher-1", username: "teacher1", displayName: "Teacher 1", role: "TEACHER" },
  { id: "seed-teacher-2", username: "teacher2", displayName: "Teacher 2", role: "TEACHER" },
  { id: "seed-teacher-3", username: "teacher3", displayName: "Teacher 3", role: "TEACHER" },
];

const students = [
  { id: "seed-student-alex", parentId: "seed-parent-1", name: "Alex" },
  { id: "seed-student-mia", parentId: "seed-parent-1", name: "Mia" },
  { id: "seed-student-leo", parentId: "seed-parent-2", name: "Leo" },
  { id: "seed-student-zoe", parentId: "seed-parent-3", name: "Zoe" },
];

const trialClasses = [
  { id: "seed-class-open", teacherId: "seed-teacher-1", title: "Fun with Fractions", startsAt: "2030-08-10T09:00:00.000Z" },
  { id: "seed-class-last-seat", teacherId: "seed-teacher-2", title: "Kitchen Chemistry", startsAt: "2030-08-11T09:00:00.000Z" },
];

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const key = await scrypt(password, salt, 64);
  return `${salt}:${key.toString("hex")}`;
}

async function seedUsers() {
  for (const user of users) {
    const password = await hashPassword(user.username);
    const result = await pool.query(
      `INSERT INTO "User" ("id", "username", "displayName", "password", "role", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, $5::"Role", NOW(), NOW())
       ON CONFLICT ("username") DO UPDATE SET
         "displayName" = EXCLUDED."displayName", "password" = EXCLUDED."password",
         "role" = EXCLUDED."role", "updatedAt" = NOW()
       RETURNING "id"`,
      [user.id, user.username, user.displayName, password, user.role],
    );
    user.id = result.rows[0].id;
  }
}

async function seedStudents() {
  for (const student of students) {
    const parentId = users.find((user) => user.id === student.parentId || user.username === `parent${student.parentId.at(-1)}`)?.id ?? student.parentId;
    await pool.query(
      `INSERT INTO "Student" ("id", "parentId", "name", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, NOW(), NOW())
       ON CONFLICT ("id") DO UPDATE SET
         "parentId" = EXCLUDED."parentId", "name" = EXCLUDED."name", "updatedAt" = NOW()`,
      [student.id, parentId, student.name],
    );
  }
}

async function seedTrialClasses() {
  for (const trialClass of trialClasses) {
    const teacher = users.find((user) => user.username === `teacher${trialClass.teacherId.at(-1)}`);
    await pool.query(
      `INSERT INTO "TrialClass" ("id", "teacherId", "title", "startsAt", "capacity", "status", "createdAt", "updatedAt")
       VALUES ($1, $2, $3, $4, 4, 'SCHEDULED', NOW(), NOW())
       ON CONFLICT ("id") DO UPDATE SET
         "teacherId" = EXCLUDED."teacherId", "title" = EXCLUDED."title",
         "startsAt" = EXCLUDED."startsAt", "capacity" = 4,
         "status" = 'SCHEDULED', "updatedAt" = NOW()`,
      [trialClass.id, teacher.id, trialClass.title, trialClass.startsAt],
    );
  }
}

async function seedConfirmedBooking({ id, studentId, parentUsername, paymentId, reference }) {
  const bookedById = users.find((user) => user.username === parentUsername).id;
  await pool.query(
    `INSERT INTO "Booking" ("id", "trialClassId", "studentId", "bookedById", "status", "confirmedAt", "createdAt", "updatedAt")
     VALUES ($1, 'seed-class-last-seat', $2, $3, 'CONFIRMED', NOW(), NOW(), NOW())
     ON CONFLICT ("id") DO UPDATE SET
       "trialClassId" = EXCLUDED."trialClassId", "studentId" = EXCLUDED."studentId",
       "bookedById" = EXCLUDED."bookedById", "status" = 'CONFIRMED',
       "confirmedAt" = EXCLUDED."confirmedAt", "updatedAt" = NOW()`,
    [id, studentId, bookedById],
  );
  await pool.query(
    `INSERT INTO "Payment" ("id", "bookingId", "status", "amount", "currency", "providerReference", "completedAt", "createdAt", "updatedAt")
     VALUES ($1, $2, 'SUCCEEDED', 150000, 'IDR', $3, NOW(), NOW(), NOW())
     ON CONFLICT ("id") DO UPDATE SET
       "bookingId" = EXCLUDED."bookingId", "status" = 'SUCCEEDED', "amount" = 150000,
       "currency" = 'IDR', "providerReference" = EXCLUDED."providerReference",
       "failureReason" = NULL, "completedAt" = EXCLUDED."completedAt", "updatedAt" = NOW()`,
    [paymentId, id, reference],
  );
}

async function seedFailureCase() {
  const bookedById = users.find((user) => user.username === "parent1").id;
  await pool.query(
    `INSERT INTO "Booking" ("id", "trialClassId", "studentId", "bookedById", "status", "createdAt", "updatedAt")
     VALUES ('seed-booking-payment-failed', 'seed-class-open', 'seed-student-mia', $1, 'PAYMENT_FAILED', NOW(), NOW())
     ON CONFLICT ("id") DO UPDATE SET
       "trialClassId" = EXCLUDED."trialClassId", "studentId" = EXCLUDED."studentId",
       "bookedById" = EXCLUDED."bookedById", "status" = 'PAYMENT_FAILED',
       "confirmedAt" = NULL, "updatedAt" = NOW()`,
    [bookedById],
  );
  await pool.query(
    `INSERT INTO "Payment" ("id", "bookingId", "status", "amount", "currency", "providerReference", "failureReason", "completedAt", "createdAt", "updatedAt")
     VALUES ('seed-payment-failed', 'seed-booking-payment-failed', 'FAILED', 150000, 'IDR', 'seed-provider-failed', 'Mock card declined', NOW(), NOW(), NOW())
     ON CONFLICT ("id") DO UPDATE SET
       "bookingId" = EXCLUDED."bookingId", "status" = 'FAILED', "amount" = 150000,
       "currency" = 'IDR', "providerReference" = EXCLUDED."providerReference",
       "failureReason" = EXCLUDED."failureReason", "completedAt" = EXCLUDED."completedAt", "updatedAt" = NOW()`,
  );
}

try {
  await pool.query("BEGIN");
  await seedUsers();
  await seedStudents();
  await seedTrialClasses();
  await seedConfirmedBooking({ id: "seed-booking-alex", studentId: "seed-student-alex", parentUsername: "parent1", paymentId: "seed-payment-alex", reference: "seed-provider-alex" });
  await seedConfirmedBooking({ id: "seed-booking-leo", studentId: "seed-student-leo", parentUsername: "parent2", paymentId: "seed-payment-leo", reference: "seed-provider-leo" });
  await seedConfirmedBooking({ id: "seed-booking-zoe", studentId: "seed-student-zoe", parentUsername: "parent3", paymentId: "seed-payment-zoe", reference: "seed-provider-zoe" });
  await seedFailureCase();
  await pool.query("COMMIT");
  console.log(`Seeded ${users.length} users, ${students.length} students, ${trialClasses.length} trial classes, 4 bookings, and 4 payments.`);
} catch (error) {
  await pool.query("ROLLBACK");
  throw error;
} finally {
  await pool.end();
}
