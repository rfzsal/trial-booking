"use client";

import { useActionState, useEffect, useState } from "react";
import { submitMockPayment, type PaymentState } from "./actions";

function formatTime(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export function PaymentPanel({ bookingId, expiresAt, pending }: { bookingId: string; expiresAt: string | null; pending: boolean }) {
  const [state, action, submitting] = useActionState<PaymentState, FormData>(submitMockPayment, {});
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!pending || !expiresAt) return;
    const update = () => setRemaining(new Date(expiresAt).getTime() - Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt, pending]);
  const expiredInBrowser = pending && remaining <= 0;

  return <div className="payment-panel">
    {pending && <div className="countdown-box"><span>Seat reserved for</span><strong>{formatTime(remaining)}</strong></div>}
    {state.error && <p className="form-error">{state.error}</p>}
    {state.message && <p className="form-success">{state.message}</p>}
    {pending && <form action={action} className="payment-actions">
      <input type="hidden" name="bookingId" value={bookingId} />
      <button name="result" value="success" disabled={submitting || expiredInBrowser}>{submitting ? "PROCESSING…" : "PAY SUCCESS"}</button>
      <button name="result" value="failure" className="secondary-button danger-button" disabled={submitting || expiredInBrowser}>FAIL PAYMENT</button>
    </form>}
    <button type="button" className="secondary-button status-button" disabled={!pending || expiredInBrowser}>CHECK STATUS</button>
    <p className="fine-print">Check Status is intentionally a no-op for this take-home slice.</p>
  </div>;
}