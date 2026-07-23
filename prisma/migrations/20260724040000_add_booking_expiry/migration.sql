ALTER TYPE "BookingStatus" ADD VALUE 'EXPIRED';

ALTER TABLE "Booking" ADD COLUMN "expiresAt" TIMESTAMP(3);

CREATE INDEX "Booking_status_expiresAt_idx"
ON "Booking"("status", "expiresAt");