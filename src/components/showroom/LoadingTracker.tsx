"use client";

import { useEffect } from "react";
import { useProgress } from "@react-three/drei";
import { showroomStore, useShowroomStore } from "@/store/showroomStore";

/**
 * Polls Drei loading progress instead of subscribing via useProgress().
 * useTexture updates the shared LoadingManager during render; a live
 * subscription would call setState on this component mid-render.
 */
export function LoadingTracker() {
  const { isReady } = useShowroomStore();

  useEffect(() => {
    if (isReady) return;

    let frame = 0;
    let settled = false;

    const sync = () => {
      const { progress, active, errors, loaded, total } = useProgress.getState();
      const value =
        total > 0 ? Math.round((loaded / total) * 100) : Math.round(progress);

      showroomStore.setLoadProgress(value);

      if (errors.length > 0) {
        showroomStore.setLoadError(
          "Some showroom assets failed to load. You can keep browsing.",
        );
      }

      if (!active && value >= 100 && !settled) {
        settled = true;
        window.setTimeout(() => showroomStore.setReady(true), 280);
        return;
      }

      frame = window.requestAnimationFrame(sync);
    };

    frame = window.requestAnimationFrame(sync);
    return () => window.cancelAnimationFrame(frame);
  }, [isReady]);

  return null;
}
