"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import {
  submitMockPayment,
  type PaymentState,
} from "@/features/bookings/controllers/booking.actions";
import { useCountdown } from "@/features/bookings/hooks/use-countdown";

export function PaymentPanel({
  bookingId,
  expiresAt,
  pending,
}: {
  bookingId: string;
  expiresAt: string | null;
  pending: boolean;
}) {
  const [state, action, submitting] = useActionState<
    PaymentState,
    FormData
  >(submitMockPayment, {});
  const countdown = useCountdown(expiresAt, pending);

  return (
    <div className="mt-6 grid gap-3.5">
      {pending ? (
        <div className="flex items-center justify-between rounded-[10px] bg-zinc-50 p-4">
          <span>Seat reserved for</span>
          <strong className="text-[26px] tabular-nums">
            {countdown.formatted}
          </strong>
        </div>
      ) : null}

      {state.error ? <FormMessage>{state.error}</FormMessage> : null}
      {state.message ? (
        <FormMessage tone="success">{state.message}</FormMessage>
      ) : null}

      {pending ? (
        <form
          action={action}
          className="grid grid-cols-2 gap-2.5 max-sm:grid-cols-1"
        >
          <input type="hidden" name="bookingId" value={bookingId} />
          <Button
            name="result"
            value="success"
            disabled={submitting || countdown.expired}
          >
            {submitting ? "PROCESSING…" : "PAY SUCCESS"}
          </Button>
          <Button
            name="result"
            value="failure"
            variant="danger"
            disabled={submitting || countdown.expired}
          >
            FAIL PAYMENT
          </Button>
        </form>
      ) : null}
    </div>
  );
}
