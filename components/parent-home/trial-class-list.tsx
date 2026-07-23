import Link from "next/link";
import type { AvailableTrialClass } from "@/lib/trial-classes";

const pastelColors = ["#FADADD", "#FDECC8", "#FFF3B0", "#DDF3D5", "#D7F0F2", "#DDE7FA", "#E7DDF7", "#F4DDF0"];
function getPastelColor(id: string) { return pastelColors[Array.from(id).reduce((total, character) => total + character.charCodeAt(0), 0) % pastelColors.length]; }

export function TrialClassList({ trialClasses }: { trialClasses: AvailableTrialClass[] }) {
  if (trialClasses.length === 0) return <section className="empty-state"><h2>No trial classes available</h2><p>Check back soon for new classes.</p></section>;
  return <section className="course-grid" aria-label="Trial classes">{trialClasses.map((trialClass) => {
    const available = Math.max(0, trialClass.capacity - trialClass._count.bookings);
    return <Link className="course-card" key={trialClass.id} href={`/trial-classes/${trialClass.id}/checkout`}>
      <div className="course-placeholder" style={{ backgroundColor: getPastelColor(trialClass.id) }} aria-hidden="true"><span>TRIAL CLASS</span></div>
      <div className="course-card-content"><h2>{trialClass.title}</h2><p className="course-quota">{available} left</p></div>
    </Link>;
  })}</section>;
}