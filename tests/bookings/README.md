# Critical booking integration tests

This suite intentionally covers only the four booking guarantees with the
highest data-integrity risk:

1. A child cannot have duplicate confirmed bookings for one class.
2. A capacity-four class cannot exceed four confirmed students.
3. A failed payment never adds the child to the confirmed roster.
4. Two concurrent contenders cannot both win the final seat.

The tests call the real booking services against PostgreSQL. They do not test
mock authentication, Server Actions, React components, or unrelated routes.

## Configure

Copy `.env.test.example` to `.env.test` and set `TEST_DATABASE_URL` to a
dedicated PostgreSQL database. For safety, the database name must end in
`_test` and must not match `DATABASE_URL`.

Existing Prisma migrations are applied automatically. The suite deletes all
rows in the dedicated test database before each case, so never point it at a
development or production database.

## Run

```bash
npm run test:booking
npm run check:booking
```
