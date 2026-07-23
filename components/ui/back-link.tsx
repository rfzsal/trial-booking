import type { ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/components/ui/cn";

export function BackLink({
  children,
  className,
  href,
}: {
  children: ReactNode;
  className?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-block text-sm font-semibold text-zinc-600 hover:text-zinc-900 hover:underline",
        className,
      )}
    >
      {children}
    </Link>
  );
}
