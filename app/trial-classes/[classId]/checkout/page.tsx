import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { expirePendingBookings, TRIAL_PRICE_IDR } from "@/lib/bookings";
import { prisma } from "@/lib/db/prisma";
import { CheckoutForm } from "./checkout-form";

export default async function CheckoutPage({ params }: { params: Promise<{ classId: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "PARENT") redirect("/app");
  const { classId } = await params;
  await expirePendingBookings(classId);
  const now = new Date();
  const [trialClass, children] = await Promise.all([
    prisma.trialClass.findUnique({
      where: { id: classId },
      include: { bookings: { where: { OR: [{ status: "CONFIRMED" }, { status: "PENDING_PAYMENT", expiresAt: { gt: now } }] }, select: { status: true } } },
    }),
    prisma.student.findMany({
      where: { parentId: user.id }, orderBy: { name: "asc" },
      include: { bookings: { where: { trialClassId: classId, status: "CONFIRMED" }, select: { id: true } } },
    }),
  ]);
  if (!trialClass) notFound();
  const available = Math.max(0, trialClass.capacity - trialClass.bookings.length);

  return (
    <main className="checkout-page"><section className="checkout-shell">
      <Link href="/" className="back-link">← Back to classes</Link>
      <div className="class-banner" aria-hidden="true"><span>OTTODOT TRIAL CLASS</span></div>
      <div className="checkout-heading"><div><p className="eyebrow">Checkout</p><h1>{trialClass.title}</h1><p className="muted">{new Intl.DateTimeFormat("en", { dateStyle: "full", timeStyle: "short" }).format(trialClass.startsAt)}</p></div><span className="quota-badge">{available} of {trialClass.capacity} seats left</span></div>
      <div className="checkout-divider" />
      <div className="price-row"><span>Trial class</span><strong>{new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(TRIAL_PRICE_IDR)}</strong></div>
      <CheckoutForm trialClassId={trialClass.id} students={children.map((child) => ({ id: child.id, name: child.name, joined: child.bookings.length > 0 }))} soldOut={available === 0} />
    </section></main>
  );
}