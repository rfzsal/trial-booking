import type { ButtonHTMLAttributes, ReactNode } from "react";
import Link from "next/link";

import { cn } from "@/components/ui/cn";

type ButtonVariant = "danger" | "primary" | "secondary";

const baseStyles =
  "inline-flex min-h-10.5 items-center justify-center rounded-lg border px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-zinc-900/15 disabled:cursor-wait disabled:opacity-65";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800",
  secondary:
    "border-zinc-900 bg-white text-zinc-900 hover:bg-zinc-50",
  danger:
    "border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export function buttonClassName(
  variant: ButtonVariant = "primary",
  className?: string,
) {
  return cn(baseStyles, variantStyles[variant], className);
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonClassName(variant, className)}
      {...props}
    />
  );
}

export function ButtonLink({
  children,
  className,
  href,
  variant = "primary",
}: {
  children: ReactNode;
  className?: string;
  href: string;
  variant?: ButtonVariant;
}) {
  return (
    <Link href={href} className={buttonClassName(variant, className)}>
      {children}
    </Link>
  );
}
