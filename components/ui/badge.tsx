import type { ReactNode } from "react";

import { cn } from "@/components/ui/cn";

const toneStyles = {
  default: "bg-zinc-100 text-zinc-600",
  failed: "bg-red-100 text-red-800",
  pending: "bg-amber-100 text-amber-800",
  success: "bg-green-100 text-green-800",
};

export function Badge({
  children,
  className,
  tone = "default",
}: {
  children: ReactNode;
  className?: string;
  tone?: keyof typeof toneStyles;
}) {
  return (
    <span
      className={cn(
        "w-fit shrink-0 rounded-full px-3 py-1.5 text-[13px] font-bold",
        toneStyles[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
