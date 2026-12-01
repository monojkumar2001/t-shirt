"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motionDuration, motionEase } from "@/lib/motion";
import { useShowroomStore } from "@/store/showroomStore";

export function LoadingScreen() {
  const { isReady, loadProgress, loadError, webglSupported } =
    useShowroomStore();
  const brandRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!brandRef.current) return;
    gsap.fromTo(
      brandRef.current,
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: motionDuration(0.7),
        ease: motionEase("power3.out"),
      },
    );
  }, []);

  useEffect(() => {
    if (!barRef.current) return;
    gsap.to(barRef.current, {
      scaleX: Math.max(0.04, loadProgress / 100),
      duration: motionDuration(0.35),
      ease: motionEase("power2.out"),
      overwrite: true,
    });
  }, [loadProgress]);

  useEffect(() => {
    if (!isReady || !rootRef.current) return;
    gsap.to(rootRef.current, {
      autoAlpha: 0,
      duration: motionDuration(0.65),
      ease: motionEase("power2.inOut"),
      pointerEvents: "none",
    });
  }, [isReady]);

  if (webglSupported === false) return null;

  return (
    <div
      ref={rootRef}
      className={`loading-screen${isReady ? " is-hidden" : ""}`}
      aria-hidden={isReady}
      role="status"
      aria-live="polite"
      aria-busy={!isReady}
    >
      <div className="loading-screen__brand" ref={brandRef}>
        <p className="loading-screen__eyebrow">Vitrine</p>
        <p className="loading-screen__sub">Virtual store</p>
      </div>

      <div className="loading-screen__meter">
        <p className="loading-screen__status">
          {loadError ? "Finishing with limited assets" : "Opening the store"}
        </p>
        <div
          className="loading-screen__track"
          aria-label="Showroom loading progress"
        >
          <div className="loading-screen__bar" ref={barRef} />
        </div>
        <p className="loading-screen__percent">{Math.round(loadProgress)}%</p>
        {loadError && (
          <p className="loading-screen__error" role="alert">
            {loadError}
          </p>
        )}
      </div>
    </div>
  );
}
