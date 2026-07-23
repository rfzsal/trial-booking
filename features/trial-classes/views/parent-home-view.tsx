import { Eyebrow } from "@/components/ui/layout";
import { ParentNavbar } from "@/features/auth/views/parent-navbar";
import type { AvailableTrialClass } from "@/features/trial-classes/contracts";
import { TrialClassList } from "@/features/trial-classes/views/trial-class-list";

export function ParentHomeView({
  trialClasses,
}: {
  trialClasses: AvailableTrialClass[];
}) {
  return (
    <div className="min-h-screen">
      <ParentNavbar />
      <main className="mx-auto w-[min(calc(100%-48px),1200px)] py-16 pb-20 max-sm:w-[min(calc(100%-32px),1200px)] max-sm:py-12 max-sm:pb-16">
        <header className="mb-8">
          <Eyebrow>Available classes</Eyebrow>
          <h1 className="text-[clamp(32px,5vw,48px)] leading-tight font-bold tracking-[-0.04em]">
            Find a trial class
          </h1>
        </header>
        <TrialClassList trialClasses={trialClasses} />
      </main>
    </div>
  );
}
