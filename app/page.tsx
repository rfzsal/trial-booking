import { redirect } from "next/navigation";

import { ParentNavbar } from "@/components/parent-home/parent-navbar";
import { TrialClassList } from "@/components/parent-home/trial-class-list";
import { getCurrentUser } from "@/lib/auth/session";
import { getAvailableTrialClasses } from "@/lib/trial-classes";

export default async function ParentHome() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role === "TEACHER") redirect("/app");

  const trialClasses = await getAvailableTrialClasses();

  return (
    <div className="parent-home">
      <ParentNavbar />

      <main className="home-content">
        <header className="home-heading">
          <p className="eyebrow">Available classes</p>
          <h1>Find a trial class</h1>
        </header>

        <TrialClassList trialClasses={trialClasses} />
      </main>
    </div>
  );
}
