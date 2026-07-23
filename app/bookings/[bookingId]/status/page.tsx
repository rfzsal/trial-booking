import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/auth.service";
import { bookingRouteIdSchema } from "@/features/bookings/schemas/booking.schema";
import { getBookingStatusPageModel } from "@/features/bookings/services/booking.service";
import { BookingStatusPageView } from "@/features/bookings/views/booking-status-page-view";
import { isApplicationError } from "@/shared/errors/application-error";

export default async function BookingStatusPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "PARENT") redirect("/app");

  const parsedId = bookingRouteIdSchema.safeParse((await params).bookingId);
  if (!parsedId.success) notFound();

  const model = await getBookingStatusPageModel(
    parsedId.data,
    user.id,
  ).catch((error: unknown) => {
    if (isApplicationError(error) && error.code === "NOT_FOUND") {
      notFound();
    }
    throw error;
  });

  return <BookingStatusPageView model={model} />;
}
