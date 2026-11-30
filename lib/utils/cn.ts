import { clsx, type ClassValue } from "clsx";

/** Tiny className helper. Kept dependency-light on purpose (§4.2). */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
