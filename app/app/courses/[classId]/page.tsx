import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export default async function TeacherCourseDetail({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role === "PARENT") redirect("/");

  const { classId } = await params;
  const trialClass = await prisma.trialClass.findFirst({
    where: { id: classId, teacherId: user.id },
    select: {
      title: true,
      capacity: true,
      bookings: {
        where: { status: "CONFIRMED" },
        orderBy: [{ confirmedAt: "asc" }, { id: "asc" }],
        select: {
          id: true,
          student: { select: { name: true } },
        },
      },
    },
  });

  if (!trialClass) notFound();

  return (
    <main className="centered-page">
      <section className="panel teacher-course-panel">
        <Link href="/app" className="back-link">
          ← Back to teacher home
        </Link>

        <header className="teacher-course-heading">
          <div>
            <p className="eyebrow">Course roster</p>
            <h1>{trialClass.title}</h1>
          </div>
          <span className="quota-badge">
            {trialClass.bookings.length}/{trialClass.capacity} confirmed
          </span>
        </header>

        {trialClass.bookings.length ? (
          <section className="student-grid" aria-label="Successfully joined students">
            {trialClass.bookings.map((booking) => (
              <article className="student-card" key={booking.id}>
                <div className="student-avatar" aria-hidden="true">
                  {booking.student.name.charAt(0).toUpperCase()}
                </div>
                <h2>{booking.student.name}</h2>
              </article>
            ))}
          </section>
        ) : (
          <section className="empty-state">
            <h2>No students have joined yet</h2>
            <p>Successfully joined students will appear here.</p>
          </section>
        )}
      </section>
    </main>
  );
}