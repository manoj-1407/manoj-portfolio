import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex items-center justify-center gap-2 text-[0.9375rem] font-medium tracking-tight transition-colors duration-200 min-h-11 px-5";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-bg hover:opacity-90",
  secondary: "border border-line text-ink hover:border-ink/60 hover:bg-surface",
  ghost: "text-ink hover:text-accent",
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
