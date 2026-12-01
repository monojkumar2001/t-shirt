"use client";

import { useMediaQuery } from "@/hooks/useMediaQuery";

/** Respects `prefers-reduced-motion: reduce`. */
export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
