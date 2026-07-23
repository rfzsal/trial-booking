"use client";

import { useActionState, useMemo, useState } from "react";
import { bookTrial, type CheckoutState } from "./actions";

type Child = { id: string; name: string; joined: boolean };

export function CheckoutForm({ trialClassId, students, soldOut }: { trialClassId: string; students: Child[]; soldOut: boolean }) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(bookTrial, {});
  const [studentId, setStudentId] = useState("");
  const selected = useMemo(() => students.find((child) => child.id === studentId), [students, studentId]);
  const blocked = !studentId || selected?.joined || soldOut || pending;

  return (
    <form action={action} className="checkout-form">
      <input type="hidden" name="trialClassId" value={trialClassId} />
      <label className="field">
        <span>Select your child</span>
        <select name="studentId" value={studentId} onChange={(event) => setStudentId(event.target.value)}>
          <option value="">Choose a child</option>
          {students.map((child) => <option key={child.id} value={child.id}>{child.name}{child.joined ? " — already joined" : ""}</option>)}
        </select>
      </label>
      {selected?.joined && <p className="form-error">{selected.name} has already joined this class.</p>}
      {soldOut && <p className="form-error">This class is sold out.</p>}
      {state.error && <p className="form-error">{state.error}</p>}
      <button type="submit" disabled={Boolean(blocked)}>{pending ? "RESERVING…" : "BOOK NOW"}</button>
      <p className="fine-print">Your seat will be held for 5 minutes while you complete mock payment.</p>
    </form>
  );
}