import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Best-effort singular form for admin labels, e.g. "Dishes" → "dish". */
export function singularize(word: string) {
  const value = word.trim().toLowerCase();
  if (value.endsWith("ies")) return `${value.slice(0, -3)}y`;
  if (/(ses|xes|zes|ches|shes)$/.test(value)) return value.slice(0, -2);
  if (value.endsWith("s")) return value.slice(0, -1);
  return value;
}
