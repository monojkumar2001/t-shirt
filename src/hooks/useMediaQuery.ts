"use client";

import { useEffect, useState } from "react";

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}

/** Tablet and below — primary mobile showroom mode. */
export function useIsMobile() {
  return useMediaQuery("(max-width: 768px)");
}

/** Narrow phones (≤390px). */
export function useIsCompactMobile() {
  return useMediaQuery("(max-width: 390px)");
}

/** Very small screens (≤320px). */
export function useIsTinyMobile() {
  return useMediaQuery("(max-width: 320px)");
}

export type ViewportTier =
  | "desktop-xl"
  | "laptop"
  | "tablet"
  | "mobile"
  | "mobile-sm";

export function useViewportTier(): ViewportTier {
  const isTiny = useMediaQuery("(max-width: 320px)");
  const isMobile = useMediaQuery("(max-width: 390px)");
  const isTablet = useMediaQuery("(max-width: 768px)");
  const isLaptop = useMediaQuery("(max-width: 1440px)");

  if (isTiny) return "mobile-sm";
  if (isMobile) return "mobile";
  if (isTablet) return "tablet";
  if (isLaptop) return "laptop";
  return "desktop-xl";
}
