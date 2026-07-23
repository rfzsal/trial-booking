# Ottodot Trial Booking Reliability

A deliberately small full-stack trial-booking flow built with Next.js 16, React 19, Prisma 7, and PostgreSQL. It prioritizes booking invariants, payment-state correctness, and last-seat safety over frontend polish.

## What is included

- Parent login and trial-class list
- Child selection and class-specific duplicate blocking
- Atomic five-minute exclusive seat holds
- Mock payment success and failure outcomes
- Booking status/order detail page with a server-based countdown
- Confirmed-only teacher roster JSON output
- Deterministic synthetic seed data for the required edge cases

Regular enrollment and real payment integration are intentionally out of scope.

## Run locally

Requirements: Node.js 20+ and PostgreSQL.

1. Copy `.env.example` to `.env` and set `DATABASE_URL` to an empty PostgreSQL database.
2. Install dependencies: `npm install`
3. Apply migrations: `npm run db:deploy`
4. Load deterministic demo data: `npm run db:seed`
5. Start the app: `npm run dev`
6. Open `http://localhost:3000`

Seeded users use their username as their password:

| Role | Username | Useful case |
| --- | --- | --- |
| Parent | `parent1` | Alex is already confirmed in Kitchen Chemistry; Mia has a historical failed payment |
| Parent | `parent2` | Leo is confirmed in Kitchen Chemistry |
| Parent | `parent3` | Zoe is confirmed in Kitchen Chemistry |
| Teacher | `teacher1` | Roster for Fun with Fractions |
| Teacher | `teacher2` | Three-student Kitchen Chemistry roster |

The seed upserts stable synthetic records and does not delete unrelated data. For a fully clean demo, point `DATABASE_URL` at a new empty database before migrating and seeding.

## Architecture and backend decisions

### Data model

- `User`: parent or teacher account.
- `Student`: belongs to one parent.
- `TrialClass`: belongs to a teacher and has configurable capacity (seeded at 4).
- `Booking`: child/class relationship and state, with an optional five-minute `expiresAt` hold.
- `Payment`: immutable mock payment attempt, including provider reference and failure reason.

Booking states are `PENDING_PAYMENT`, `CONFIRMED`, `PAYMENT_FAILED`, `SOLD_OUT`, `CANCELLED`, and `EXPIRED`. Payment states are `PENDING`, `SUCCEEDED`, `FAILED`, and `VOIDED`.

### Main interfaces

- `createBookingHold(...)` creates a pending booking after ownership, duplicate, and capacity checks.
- `recordMockPayment(...)` records success/failure and performs the guarded transition to a terminal booking state.
- `/trial-classes/[id]/checkout` is the parent checkout.
- `/bookings/[id]/status` is the status and mock payment page.
- `GET /api/trial-classes/[id]/roster` returns confirmed students to the assigned teacher only.

### Invariants and where they live

The UI disables obviously invalid actions for feedback, but it is not trusted. Server functions validate session role, child ownership, record ownership, class state, booking state, expiry, duplicate status, and capacity. PostgreSQL partial unique indexes prevent more than one active child/class booking and more than one successful payment per booking. Transactional row locks serialize operations competing for the same class.

Expired holds are marked lazily when class availability, checkout, status, or booking mutations are accessed. A production system would also run a scheduled cleanup job so reporting does not depend on reads.

### Duplicate and payment failure behavior

An active partial unique index covers `(studentId, trialClassId)` for pending or confirmed bookings. Failed, expired, sold-out, and cancelled attempts remain as history while allowing a later retry. A failed mock payment records a `FAILED` payment and transitions the booking to `PAYMENT_FAILED`; it never appears on the confirmed roster and releases capacity immediately.

### Last-seat race

This implementation uses an **exclusive five-minute hold**. Hold creation locks the `TrialClass` row with `SELECT ... FOR UPDATE`, expires stale holds, and counts confirmed plus active pending bookings before inserting. If User A obtains the fourth slot, User B cannot obtain another active hold until A pays, fails, or expires. Concurrent attempts serialize at the class row, so only one succeeds.

This deliberately prevents step 3 of the prompt's example: User B cannot complete payment first because the final seat is already held by User A. Payment success still locks the class and booking and rechecks confirmed capacity as defense in depth, so stale or externally-created pending records cannot overbook either.

Tradeoff: an abandoned checkout can make a seat unavailable for up to five minutes. This was accepted because the requested flow explicitly reserves quota and uses a visible five-minute timeout. A production alternative is a soft hold with confirmation-time arbitration, which improves utilization but can let a user pay and then receive a sold-out/refund outcome.

## Verification

Automated tests were omitted at the request of the exercise operator. Verification commands:

```bash
npm run lint
npm run build
```

Manual checks:

1. Log in as `parent1`; open Kitchen Chemistry and select Alex. `BOOK NOW` is blocked because Alex is already confirmed.
2. Select Mia for Kitchen Chemistry. The single remaining seat is held and the status page shows a five-minute timer.
3. In another session as another eligible parent, verify the class shows no availability while the hold is active.
4. Choose `FAIL PAYMENT`; verify the booking becomes failed and the seat is available again.
5. Repeat and choose `PAY SUCCESS`; verify the booking becomes confirmed.
6. Log in as the assigned teacher and open the roster JSON. Only confirmed students are returned.

For a stronger concurrency check, send two create-hold requests for the last seat from separate authenticated sessions at the same time and inspect that only one `PENDING_PAYMENT` row is created.

## Scope, operations, and follow-ups

Time spent: approximately 3–4 hours, capped to the requested timebox.

Deliberately cut: real payment provider/webhooks, refunds, regular enrollment, admin mutation UI, email, scheduled workers, automated tests, and production observability.

After release I would monitor hold-creation conflicts, sold-out/voided confirmations, payment-to-confirmation mismatch, duplicate-index violations, hold expiry rate, confirmation latency, roster count versus capacity, and transaction/lock latency.

With more time I would add integration tests that run concurrent PostgreSQL transactions, a payment-webhook idempotency key, a scheduled expiry worker, structured audit events, retry-safe provider callbacks, and browser-level happy/failure flow coverage.