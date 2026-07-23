import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/auth.service";
import { bookingRouteIdSchema } from "@/features/bookings/schemas/booking.schema";
import { getTeacherRoster } from "@/features/teacher/services/teacher.service";
import { TeacherRosterView } from "@/features/teacher/views/teacher-roster-view";
import { isApplicationError } from "@/shared/errors/application-error";

export default async function TeacherCourseDetail({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role === "PARENT") redirect("/");

  const parsedId = bookingRouteIdSchema.safeParse((await params).classId);
  if (!parsedId.success) notFound();

  const roster = await getTeacherRoster(parsedId.data, user.id).catch(
    (error: unknown) => {
      if (isApplicationError(error) && error.code === "NOT_FOUND") {
        notFound();
      }
      throw error;
    },
  );

  return <TeacherRosterView roster={roster} />;
}
