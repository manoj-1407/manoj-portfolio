"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "./ThemeProvider";

const ORDER: Theme[] = ["light", "dark", "system"];

const LABELS: Record<Theme, string> = {
  light: "Light theme",
  dark: "Dark theme",
  system: "System theme",
};

/** Cycles light → dark → system (§2). Keyboard-operable, 44px target. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`${LABELS[theme]}. Switch to ${LABELS[next].toLowerCase()}.`}
      title={LABELS[theme]}
      className="inline-flex size-11 items-center justify-center border border-transparent text-muted transition-colors hover:border-line hover:text-ink"
    >
      <Icon aria-hidden className="size-[1.05rem]" strokeWidth={1.5} />
    </button>
  );
}
