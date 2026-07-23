import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { expirePendingBookings, TRIAL_PRICE_IDR } from "@/lib/bookings";
import { prisma } from "@/lib/db/prisma";
import { PaymentPanel } from "./payment-panel";

const statusCopy: Record<string, { label: string; tone: string; description: string }> = {
  PENDING_PAYMENT: { label: "Pending payment", tone: "pending", description: "Your seat is held. Complete payment before the timer ends." },
  CONFIRMED: { label: "Confirmed", tone: "success", description: "Payment succeeded and the child is on the class roster." },
  PAYMENT_FAILED: { label: "Payment failed", tone: "failed", description: "Payment was not completed and the seat has been released." },
  SOLD_OUT: { label: "Sold out", tone: "failed", description: "The final seat was taken before this booking could be confirmed." },
  CANCELLED: { label: "Cancelled", tone: "failed", description: "This booking was cancelled." },
  EXPIRED: { label: "Expired", tone: "failed", description: "The five-minute hold expired and the seat was released." },
};

export default async function BookingStatusPage({ params }: { params: Promise<{ bookingId: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "PARENT") redirect("/app");
  const { bookingId } = await params;
  const first = await prisma.booking.findUnique({ where: { id: bookingId }, select: { trialClassId: true, bookedById: true } });
  if (!first || first.bookedById !== user.id) notFound();
  await expirePendingBookings(first.trialClassId);
  const booking = await prisma.booking.findUnique({ where: { id: bookingId }, include: { trialClass: true, student: true, payments: { orderBy: { createdAt: "desc" } } } });
  if (!booking) notFound();
  const status = statusCopy[booking.status];

  return <main className="checkout-page"><section className="checkout-shell status-shell">
    <Link href="/" className="back-link">← Back to classes</Link>
    <div className="class-banner status-banner" aria-hidden="true"><span>BOOKING DETAILS</span></div>
    <div className="status-heading"><div><p className="eyebrow">Booking status</p><h1>{booking.trialClass.title}</h1></div><span className={`status-pill ${status.tone}`}>{status.label}</span></div>
    <p className="status-description">{status.description}</p>
    <dl className="order-details">
      <div><dt>Child</dt><dd>{booking.student.name}</dd></div>
      <div><dt>Class date</dt><dd>{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(booking.trialClass.startsAt)}</dd></div>
      <div><dt>Booking reference</dt><dd className="reference">{booking.id}</dd></div>
      <div><dt>Amount</dt><dd>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(TRIAL_PRICE_IDR)}</dd></div>
      <div><dt>Latest payment</dt><dd>{booking.payments[0]?.status.replaceAll("_", " ") ?? "Not attempted"}</dd></div>
    </dl>
    <PaymentPanel bookingId={booking.id} expiresAt={booking.expiresAt?.toISOString() ?? null} pending={booking.status === "PENDING_PAYMENT"} />
    {booking.status !== "PENDING_PAYMENT" && booking.status !== "CONFIRMED" && <Link className="button-link" href="/">BACK TO CLASSES</Link>}
  </section></main>;
}