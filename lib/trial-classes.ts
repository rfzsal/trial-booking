import "server-only";

import { expirePendingBookings } from "@/lib/bookings";
import { prisma } from "@/lib/db/prisma";

export type AvailableTrialClass = {
  id: string;
  title: string;
  capacity: number;
  _count: { bookings: number };
};

export async function getAvailableTrialClasses(): Promise<AvailableTrialClass[]> {
  await expirePendingBookings();
  const now = new Date();
  return prisma.trialClass.findMany({
    where: { startsAt: { gte: now }, status: "SCHEDULED" },
    orderBy: { startsAt: "asc" },
    select: {
      id: true, title: true, capacity: true,
      _count: { select: { bookings: { where: { OR: [{ status: "CONFIRMED" }, { status: "PENDING_PAYMENT", expiresAt: { gt: now } }] } } } },
    },
  });
}