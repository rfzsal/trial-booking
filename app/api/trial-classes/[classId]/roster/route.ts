import { bookingRouteIdSchema } from "@/features/bookings/schemas/booking.schema";
import { getCurrentUser } from "@/features/auth/services/auth.service";
import { getTeacherRosterApi } from "@/features/teacher/services/teacher.service";
import { isApplicationError } from "@/shared/errors/application-error";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ classId: string }> },
) {
  const user = await getCurrentUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role !== "TEACHER") {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsedId = bookingRouteIdSchema.safeParse((await params).classId);
  if (!parsedId.success) {
    return Response.json({ error: "Class not found" }, { status: 404 });
  }

  try {
    const roster = await getTeacherRosterApi(parsedId.data, user.id);
    return Response.json(roster);
  } catch (error) {
    if (isApplicationError(error) && error.code === "NOT_FOUND") {
      return Response.json({ error: "Class not found" }, { status: 404 });
    }
    throw error;
  }
}
