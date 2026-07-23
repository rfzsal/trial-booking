import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export default async function TeacherHome() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "PARENT") redirect("/");
  const classes = await prisma.trialClass.findMany({ where: { teacherId: user.id }, orderBy: { startsAt: "asc" }, include: { _count: { select: { bookings: { where: { status: "CONFIRMED" } } } } } });
  return <main className="centered-page"><section className="panel teacher-panel"><p className="eyebrow">Teacher home</p><h1>Welcome, {user.displayName}</h1><p className="muted">Confirmed roster output for your trial classes.</p>
    <div className="teacher-class-list">{classes.length ? classes.map((trialClass) => <article key={trialClass.id}><div><strong>{trialClass.title}</strong><span>{trialClass._count.bookings}/{trialClass.capacity} confirmed</span></div><Link href={`/api/trial-classes/${trialClass.id}/roster`} className="text-link">View roster JSON →</Link></article>) : <p className="muted">No classes assigned.</p>}</div>
    <form action={logout}><button type="submit" className="secondary-button">Sign out</button></form>
  </section></main>;
}