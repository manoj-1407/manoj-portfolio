"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme, type Theme } from "./ThemeProvider";

const ORDER: Theme[] = ["light", "dark", "system"];

const LABELS: Record<Theme, string> = {
  light: "Light theme",
  dark: "Dark theme",
  system: "System theme",
};

/** Cycles light → dark → system. Keyboard-operable, 44px target. */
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
      className="clay-chip group inline-flex size-11 items-center justify-center text-muted transition-colors hover:text-accent"
    >
      <Icon
        aria-hidden
        className="size-[1.05rem] transition-transform duration-500 group-hover:rotate-[35deg]"
        strokeWidth={1.5}
      />
    </button>
  );
}
