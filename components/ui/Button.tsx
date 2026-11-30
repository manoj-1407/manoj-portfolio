import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "group relative inline-flex items-center justify-center gap-2 rounded-full text-[0.9375rem] font-medium tracking-tight transition-all duration-200 ease-[var(--ease-out)] min-h-11 px-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-bg shadow-[var(--shadow-2)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-3)] active:translate-y-0",
  secondary: "glass-card text-ink hover:-translate-y-0.5 hover:border-accent/40",
  ghost: "text-muted hover:text-accent underline-offset-4 hover:underline decoration-1",
};

export function Button({
  href,
  children,
  variant = "secondary",
  className,
  external,
  type,
  disabled,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  external?: boolean;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const classes = cn(base, variants[variant], className);

  if (href) {
    if (external) {
      return (
        <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type ?? "button"} className={classes} disabled={disabled}>
      {children}
    </button>
  );
}
