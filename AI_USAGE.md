# AI Usage

## Tools used

I used OpenAI Codex as a coding and planning assistant while working in the repository.

## What AI was used for

- Inspecting the existing Next.js, Prisma, authentication, and seed structure
- Turning the product request and take-home brief into a bounded implementation plan
- Drafting transactional booking/payment logic and minimal UI components
- Checking the implementation against the required edge cases
- Drafting reviewer-facing architecture and verification notes

## Where AI helped me move faster

AI quickly mapped the existing `Booking` and `Payment` states to a complete checkout flow and identified that PostgreSQL row locking plus the existing partial unique indexes could provide a compact reliability story without adding infrastructure.

## Where I corrected or rejected AI output

AI initially recommended a soft hold where pending bookings would not consume capacity and the last seat would be decided at payment confirmation. I rejected that recommendation in favor of an exclusive five-minute hold because the product request explicitly said to reserve quota. The final design documents the utilization tradeoff and still rechecks capacity at confirmation.

I also corrected an early expiry-path draft that updated a booking and then threw inside the same transaction, which would have rolled back the expiry update. The final path returns the persisted expired booking state instead.

## What I would change next time

I would decide the hold policy before drafting backend flows, then ask AI to generate a small concurrency decision table first. That would reduce iteration around the tension between exclusive reservations and confirmation-time races.

## How the result was verified

I reviewed all generated changes against the existing schema and auth boundaries, generated the Prisma client, ran lint and a production build, and manually traced successful payment, failed payment, duplicate child/class, expiry, authorization, roster filtering, and last-seat transaction paths. Automated tests were intentionally omitted per instruction.