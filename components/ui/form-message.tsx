import type { ReactNode } from "react";

export function FormMessage({
  children,
  tone = "error",
}: {
  children: ReactNode;
  tone?: "error" | "success";
}) {
  return (
    <p
      className={
        tone === "error"
          ? "text-sm text-red-700"
          : "text-sm text-green-700"
      }
      role={tone === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      {children}
    </p>
  );
}
