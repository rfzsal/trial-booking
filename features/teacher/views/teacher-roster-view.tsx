import { BackLink } from "@/components/ui/back-link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { CenteredPage, Eyebrow, Panel } from "@/components/ui/layout";
import type { TeacherRoster } from "@/features/teacher/contracts";

export function TeacherRosterView({ roster }: { roster: TeacherRoster }) {
  return (
    <CenteredPage>
      <Panel className="max-w-230">
        <BackLink href="/app" className="mb-5.5">
          ← Back to teacher home
        </BackLink>

        <header className="mb-7 flex items-start justify-between gap-5 max-sm:grid">
          <div>
            <Eyebrow>Course roster</Eyebrow>
            <h1 className="text-[28px] leading-tight font-bold">
              {roster.title}
            </h1>
          </div>
          <Badge>
            {roster.students.length}/{roster.capacity} confirmed
          </Badge>
        </header>

        {roster.students.length ? (
          <section
            className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-4.5 max-sm:grid-cols-1"
            aria-label="Successfully joined students"
          >
            {roster.students.map((student) => (
              <article
                className="flex min-h-23 items-center gap-3.5 rounded-[14px] border border-zinc-300 bg-white p-4.5 shadow-[0_8px_24px_rgb(24_24_27/0.05)]"
                key={student.bookingId}
              >
                <div
                  className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e7ddf7] text-lg font-extrabold text-[#5b477a]"
                  aria-hidden="true"
                >
                  {student.name.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-[17px] font-bold">{student.name}</h2>
              </article>
            ))}
          </section>
        ) : (
          <EmptyState
            title="No students have joined yet"
            description="Successfully joined students will appear here."
          />
        )}
      </Panel>
    </CenteredPage>
  );
}
