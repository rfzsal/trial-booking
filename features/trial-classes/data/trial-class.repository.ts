import "server-only";

import { prisma } from "@/infrastructure/database/prisma";

export async function findAvailableTrialClasses(now: Date) {
  return prisma.trialClass.findMany({
    where: {
      startsAt: { gte: now },
      status: "SCHEDULED",
    },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      title: true,
      capacity: true,
      _count: {
        select: {
          bookings: {
            where: {
              OR: [
                { status: "CONFIRMED" },
                {
                  status: "PENDING_PAYMENT",
                  expiresAt: { gt: now },
                },
              ],
            },
          },
        },
      },
    },
  });
}
