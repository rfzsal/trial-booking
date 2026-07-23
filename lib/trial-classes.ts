import "server-only";

import { prisma } from "@/lib/db/prisma";

export type AvailableTrialClass = {
  id: string;
  title: string;
  capacity: number;
  _count: {
    bookings: number;
  };
};

export async function getAvailableTrialClasses(): Promise<
  AvailableTrialClass[]
> {
  return prisma.trialClass.findMany({
    where: {
      startsAt: { gte: new Date() },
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
            where: { status: "CONFIRMED" },
          },
        },
      },
    },
  });
}
