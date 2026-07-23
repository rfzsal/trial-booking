# Ottodot Trial Booking

A deliberately small full-stack trial-booking flow built with Next.js 16,
React 19, Prisma 7, and PostgreSQL. The implementation prioritizes booking
invariants, payment-state correctness, and a maintainable service/data/view
architecture.

## Scope

Included:

- Mock parent and teacher account selection
- Parent trial-class discovery and child selection
- Atomic five-minute exclusive seat holds
- Mock payment success and failure outcomes
- Booking status details and countdown
- Confirmed-only teacher roster UI and JSON API
- Deterministic synthetic seed data

Real authentication, real payment providers, refunds, regular enrollment,
admin tooling, email, and scheduled workers remain intentionally out of scope.
The mock adapters are isolated so provider integrations can replace them
without moving booking policy into the UI.

## Run locally

Requirements: Node.js 20+ and PostgreSQL.

1. Copy `.env.example` to `.env` and point `DATABASE_URL` to an empty database.
2. Install dependencies with `npm install`.
3. Apply migrations with `npm run db:deploy`.
4. Load demo data with `npm run db:seed`.
5. Start the app with `npm run dev`.
6. Open `http://localhost:3000`.

Seeded users use the account picker on `/login`:

| Role | Username | Useful case |
| --- | --- | --- |
| Parent | `parent1` | Existing confirmation and historical payment failure |
| Parent | `parent2` | Confirmed Kitchen Chemistry booking |
| Parent | `parent3` | Confirmed Kitchen Chemistry booking |
| Teacher | `teacher1` | Fun with Fractions roster |
| Teacher | `teacher2` | Kitchen Chemistry roster |

The seed upserts stable synthetic records and does not delete unrelated data.

## Architecture

The runtime uses a feature-first MVC-style dependency flow:

```text
Next.js page / action / route
              ↓
        feature service
              ↓
       data repository
              ↓
      Prisma / PostgreSQL
```

```text
app/                 Route entry points and framework error UI
components/ui/       Reusable, presentation-only Tailwind primitives
features/
  auth/              Controllers, data, schemas, services, views
  bookings/          Controllers, data, schemas, services, views, hooks
  teacher/           Data, services, views
  trial-classes/     Data, services, views
infrastructure/      Prisma client and external-system adapters
shared/              Config, action contracts, errors, formatting, logging
prisma/              Schema, migrations, and deterministic seed
```

Route files handle framework concerns only: params, redirects, not-found
responses, and rendering. Server Actions validate untrusted form data and
translate expected application errors. Services own authorization and business
rules. Repositories are the only feature modules allowed to import the database
adapter, and they return minimal projections rather than Prisma records.

Client Components receive explicit serializable DTOs. Interactive UI logic is
kept in views and hooks; database and booking policy remain server-only.

## Booking and payment correctness

The UI prevents obviously invalid actions for feedback, but it is never trusted.
The server verifies session role, child ownership, booking ownership, class
state, class start time, booking state, expiry, duplicate status, and capacity.

An exclusive hold is created inside a PostgreSQL transaction:

1. Lock the target `TrialClass` row with `SELECT ... FOR UPDATE`.
2. Mark stale holds for that class as expired.
3. Verify the class is scheduled and has not started.
4. Verify the selected child belongs to the parent.
5. Reuse an existing active hold or reject an existing confirmation.
6. Count confirmed bookings plus non-expired holds.
7. Create a five-minute hold only when capacity remains.

Payment also locks the class and booking, validates ownership and state, checks
expiry, and rechecks confirmed capacity before recording success.

Database constraints provide defense in depth:

- Positive class capacity and non-negative payment amount checks
- One active pending/confirmed booking per child and class
- One successful payment per booking
- Unique provider references and indexed ownership/status lookups

Availability reads ignore expired holds without mutating during Server
Component rendering. Booking/payment mutations persist stale holds as expired.
A future reporting deployment can invoke the same expiry policy from a
scheduled worker.

## Routes and interfaces

- `/` — parent class list
- `/login` — mock account selection
- `/trial-classes/[classId]/checkout` — parent checkout
- `/bookings/[bookingId]/status` — status and mock payment
- `/app` — teacher class list
- `/app/courses/[classId]` — confirmed roster
- `GET /api/trial-classes/[classId]/roster` — assigned-teacher roster JSON

The roster endpoint returns:

```json
{
  "class": {
    "id": "string",
    "title": "string",
    "startsAt": "ISO-8601",
    "capacity": 4
  },
  "confirmedCount": 1,
  "roster": [
    {
      "bookingId": "string",
      "student": { "id": "string", "name": "string" },
      "confirmedAt": "ISO-8601"
    }
  ]
}
```

## Verification

Run the complete local gate:

```bash
npm run check
```

This runs ESLint (including data-boundary rules), TypeScript, and a production
Next.js build. Automated test infrastructure is intentionally deferred.

Manual edge-case matrix:

1. Confirm unauthenticated users redirect to `/login` and roles cannot access
   the other role's views.
2. Confirm a parent cannot access another parent's booking or child.
3. Confirm a previously joined child is blocked for that class.
4. Create a hold and verify availability decreases until failure or expiry.
5. Submit mock failure and verify capacity is released and roster is unchanged.
6. Submit mock success and verify confirmation and teacher roster output.
7. Use two sessions for the final seat and verify only one active hold exists.
8. Repeat payment submission and verify no second successful payment is stored.
9. Access a past scheduled class directly and verify a hold cannot be created.
10. Verify the roster API returns only confirmed students for the assigned
    teacher and returns 401/403/404 for invalid access.

For multi-instance self-hosting, configure one stable
`NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` across all instances and use rolling
deployments so in-flight Server Actions remain recoverable.
