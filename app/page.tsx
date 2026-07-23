import { redirect } from "next/navigation";

import { getCurrentUser } from "@/features/auth/services/auth.service";
import { getAvailableTrialClasses } from "@/features/trial-classes/services/trial-class.service";
import { ParentHomeView } from "@/features/trial-classes/views/parent-home-view";

export default async function ParentHome() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role === "TEACHER") redirect("/app");

  const trialClasses = await getAvailableTrialClasses();
  return <ParentHomeView trialClasses={trialClasses} />;
}
