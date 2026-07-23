import { getCurrentUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export async function GET(_request: Request, { params }: { params: Promise<{ classId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role !== "TEACHER") return Response.json({ error: "Forbidden" }, { status: 403 });
  const { classId } = await params;
  const trialClass = await prisma.trialClass.findFirst({
    where: { id: classId, teacherId: user.id },
    select: { id: true, title: true, startsAt: true, capacity: true, bookings: { where: { status: "CONFIRMED" }, orderBy: { confirmedAt: "asc" }, select: { id: true, confirmedAt: true, student: { select: { id: true, name: true } } } } },
  });
  if (!trialClass) return Response.json({ error: "Class not found" }, { status: 404 });
  return Response.json({ class: { id: trialClass.id, title: trialClass.title, startsAt: trialClass.startsAt, capacity: trialClass.capacity }, confirmedCount: trialClass.bookings.length, roster: trialClass.bookings.map((booking) => ({ bookingId: booking.id, student: booking.student, confirmedAt: booking.confirmedAt })) });
}