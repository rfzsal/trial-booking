"use client";

import { useActionState, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import type { CheckoutStudent } from "@/features/bookings/contracts";
import {
  bookTrial,
  type CheckoutState,
} from "@/features/bookings/controllers/booking.actions";

export function CheckoutForm({
  soldOut,
  students,
  trialClassId,
}: {
  soldOut: boolean;
  students: CheckoutStudent[];
  trialClassId: string;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(
    bookTrial,
    {},
  );
  const [studentId, setStudentId] = useState("");
  const selected = useMemo(
    () => students.find((child) => child.id === studentId),
    [students, studentId],
  );
  const blocked = !studentId || selected?.joined || soldOut || pending;

  return (
    <form action={action} className="grid gap-4">
      <input type="hidden" name="trialClassId" value={trialClassId} />
      <label className="grid gap-2">
        <span className="text-sm font-semibold">Select your child</span>
        <select
          name="studentId"
          value={studentId}
          onChange={(event) => setStudentId(event.target.value)}
          className="h-11 w-full rounded-lg border border-zinc-300 bg-white px-3 outline-none focus:border-zinc-800 focus:ring-3 focus:ring-zinc-800/10"
        >
          <option value="">Choose a child</option>
          {students.map((child) => (
            <option key={child.id} value={child.id}>
              {child.name}
              {child.joined ? " — already joined" : ""}
            </option>
          ))}
        </select>
      </label>

      {selected?.joined ? (
        <FormMessage>
          {selected.name} has already joined this class.
        </FormMessage>
      ) : null}
      {soldOut ? <FormMessage>This class is sold out.</FormMessage> : null}
      {state.error ? <FormMessage>{state.error}</FormMessage> : null}

      <Button type="submit" disabled={Boolean(blocked)}>
        {pending ? "RESERVING…" : "BOOK NOW"}
      </Button>
    </form>
  );
}
