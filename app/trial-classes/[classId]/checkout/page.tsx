import { notFound, redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/auth.service";
import { bookingRouteIdSchema } from "@/features/bookings/schemas/booking.schema";
import { getCheckoutPageModel } from "@/features/bookings/services/booking.service";
import { CheckoutPageView } from "@/features/bookings/views/checkout-page-view";
import { isApplicationError } from "@/shared/errors/application-error";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "PARENT") redirect("/app");

  const parsedId = bookingRouteIdSchema.safeParse((await params).classId);
  if (!parsedId.success) notFound();

  const model = await getCheckoutPageModel(parsedId.data, user.id).catch(
    (error: unknown) => {
      if (isApplicationError(error) && error.code === "NOT_FOUND") {
        notFound();
      }
      throw error;
    },
  );

  return <CheckoutPageView model={model} />;
}
