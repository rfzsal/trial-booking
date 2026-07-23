import "server-only";

import type { AvailableTrialClass } from "@/features/trial-classes/contracts";
import { findAvailableTrialClasses } from "@/features/trial-classes/data/trial-class.repository";

export async function getAvailableTrialClasses(): Promise<
  AvailableTrialClass[]
> {
  const classes = await findAvailableTrialClasses(new Date());

  return classes.map((trialClass) => ({
    id: trialClass.id,
    title: trialClass.title,
    capacity: trialClass.capacity,
    availableSeats: Math.max(
      0,
      trialClass.capacity - trialClass._count.bookings,
    ),
  }));
}
