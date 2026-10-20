import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatConfidence(score: number): {
  label: "High" | "Review needed" | "Unclear";
  color: string;
  badgeClass: string;
} {
  if (score >= 0.85) {
    return {
      label: "High",
      color: "#166534",
      badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    };
  }
  if (score >= 0.6) {
    return {
      label: "Review needed",
      color: "#854d0e",
      badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    label: "Unclear",
    color: "#991b1b",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
  };
}
