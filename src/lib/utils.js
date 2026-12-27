import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Merge Tailwind classes safely (shadcn-standard helper).
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
