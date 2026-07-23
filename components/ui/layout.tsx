import type { ReactNode } from "react";

import { cn } from "@/components/ui/cn";

export function CenteredPage({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-screen place-items-center p-6">
      {children}
    </main>
  );
}

export function Panel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "w-full max-w-md rounded-xl border border-zinc-300 bg-white p-8 shadow-[0_8px_30px_rgb(0_0_0/0.06)]",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-2 text-[13px] font-bold tracking-[0.08em] text-zinc-500 uppercase">
      {children}
    </p>
  );
}
