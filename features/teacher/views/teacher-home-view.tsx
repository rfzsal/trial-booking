import Link from "next/link";

import { Button } from "@/components/ui/button";
import { CenteredPage, Eyebrow, Panel } from "@/components/ui/layout";
import { logout } from "@/features/auth/controllers/auth.actions";
import type { TeacherClassSummary } from "@/features/teacher/contracts";

export function TeacherHomeView({
  classes,
  displayName,
}: {
  classes: TeacherClassSummary[];
  displayName: string;
}) {
  return (
    <CenteredPage>
      <Panel className="max-w-170">
        <Eyebrow>Teacher home</Eyebrow>
        <h1 className="text-[28px] leading-tight font-bold">
          Welcome, {displayName}
        </h1>
        <p className="mt-2.5 mb-6 leading-6 text-zinc-500">
          Confirmed roster output for your trial classes.
        </p>

        <div className="mb-6 grid gap-2.5">
          {classes.length ? (
            classes.map((trialClass) => (
              <article
                key={trialClass.id}
                className="flex items-center justify-between gap-4.5 rounded-[9px] border border-zinc-300 p-3.5 max-sm:flex-col max-sm:items-start"
              >
                <div className="grid gap-1">
                  <strong>{trialClass.title}</strong>
                  <span className="text-[13px] text-zinc-500">
                    {trialClass.confirmedCount}/{trialClass.capacity} confirmed
                  </span>
                </div>
                <Link
                  href={`/app/courses/${trialClass.id}`}
                  className="text-sm font-semibold text-zinc-600 hover:text-zinc-900 hover:underline"
                >
                  View students →
                </Link>
              </article>
            ))
          ) : (
            <p className="text-zinc-500">No classes assigned.</p>
          )}
        </div>

        <form action={logout}>
          <Button type="submit" variant="secondary">
            Sign out
          </Button>
        </form>
      </Panel>
    </CenteredPage>
  );
}
