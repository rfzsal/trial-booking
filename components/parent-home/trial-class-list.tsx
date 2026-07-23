import type { AvailableTrialClass } from "@/lib/trial-classes";

const pastelColors = [
  "#FADADD",
  "#FDECC8",
  "#FFF3B0",
  "#DDF3D5",
  "#D7F0F2",
  "#DDE7FA",
  "#E7DDF7",
  "#F4DDF0",
];

function getPastelColor(id: string) {
  const hash = Array.from(id).reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );

  return pastelColors[hash % pastelColors.length];
}

type TrialClassListProps = {
  trialClasses: AvailableTrialClass[];
};

export function TrialClassList({ trialClasses }: TrialClassListProps) {
  if (trialClasses.length === 0) {
    return (
      <section className="empty-state">
        <h2>No trial classes available</h2>
        <p>Check back soon for new classes.</p>
      </section>
    );
  }

  return (
    <section className="course-grid" aria-label="Trial classes">
      {trialClasses.map((trialClass) => (
        <article className="course-card" key={trialClass.id}>
          <div
            className="course-placeholder"
            style={{ backgroundColor: getPastelColor(trialClass.id) }}
            aria-hidden="true"
          />
          <div className="course-card-content">
            <h2>{trialClass.title}</h2>
            <p className="course-quota">
              {trialClass._count.bookings}/{trialClass.capacity}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}
