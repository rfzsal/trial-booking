import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { AvailableTrialClass } from "@/features/trial-classes/contracts";

const pastelColors = [
  "bg-[#fadadd]",
  "bg-[#fdecc8]",
  "bg-[#fff3b0]",
  "bg-[#ddf3d5]",
  "bg-[#d7f0f2]",
  "bg-[#dde7fa]",
  "bg-[#e7ddf7]",
  "bg-[#f4ddf0]",
];

function getPastelColor(id: string) {
  const value = Array.from(id).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );
  return pastelColors[value % pastelColors.length];
}

export function TrialClassList({
  trialClasses,
}: {
  trialClasses: AvailableTrialClass[];
}) {
  if (trialClasses.length === 0) {
    return (
      <EmptyState
        title="No trial classes available"
        description="Check back soon for new classes."
      />
    );
  }

  return (
    <section
      className="grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-6 max-sm:grid-cols-1"
      aria-label="Trial classes"
    >
      {trialClasses.map((trialClass) => (
        <Link
          className="overflow-hidden rounded-2xl border border-zinc-300 bg-white text-inherit shadow-[0_10px_30px_rgb(24_24_27/0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_38px_rgb(24_24_27/0.1)]"
          key={trialClass.id}
          href={`/trial-classes/${trialClass.id}/checkout`}
        >
          <div
            className={`grid aspect-16/10 place-items-center text-xs font-extrabold tracking-[0.16em] text-zinc-900/45 ${getPastelColor(trialClass.id)}`}
            aria-hidden="true"
          >
            <span>TRIAL CLASS</span>
          </div>
          <div className="flex items-start justify-between gap-4 p-5">
            <h2 className="text-lg leading-snug font-bold">
              {trialClass.title}
            </h2>
            <Badge>{trialClass.availableSeats} left</Badge>
          </div>
        </Link>
      ))}
    </section>
  );
}
