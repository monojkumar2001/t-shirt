import gsap from "gsap";

let reducedMotion = false;

export function setReducedMotionPreference(value: boolean) {
  reducedMotion = value;
  gsap.globalTimeline.timeScale(value ? 4 : 1);
}

export function prefersReducedMotion() {
  return reducedMotion;
}

/** Shorten or skip durations when reduced motion is preferred. */
export function motionDuration(seconds: number) {
  if (reducedMotion) return Math.min(0.01, seconds * 0.05);
  return seconds;
}

export function motionEase(ease: string) {
  return reducedMotion ? "none" : ease;
}
