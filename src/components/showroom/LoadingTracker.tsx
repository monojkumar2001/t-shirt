"use client";

import { useEffect } from "react";
import { useProgress } from "@react-three/drei";
import { showroomStore } from "@/store/showroomStore";

/**
 * Syncs Drei/Three LoadingManager progress into the showroom store.
 * Mount inside the Canvas tree (or alongside textures that report progress).
 */
export function LoadingTracker() {
  const { progress, active, errors, loaded, total } = useProgress();

  useEffect(() => {
    const value =
      total > 0 ? Math.round((loaded / total) * 100) : Math.round(progress);
    showroomStore.setLoadProgress(value);

    if (!active && value >= 100) {
      window.setTimeout(() => showroomStore.setReady(true), 280);
    }
  }, [progress, active, loaded, total]);

  useEffect(() => {
    if (errors.length > 0) {
      showroomStore.setLoadError(
        "Some showroom assets failed to load. You can keep browsing.",
      );
    }
  }, [errors]);

  return null;
}
