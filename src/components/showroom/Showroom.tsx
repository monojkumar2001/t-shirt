"use client";

import { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { LoadingTracker } from "@/components/showroom/LoadingTracker";
import { ShowroomScene } from "@/components/showroom/ShowroomScene";
import { preloadShowroomAssets } from "@/components/showroom/preloadShowroomAssets";
import { WebGLFallback } from "@/components/ui/WebGLFallback";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useWebGLSupport } from "@/hooks/useWebGLSupport";
import { setReducedMotionPreference } from "@/lib/motion";
import { showroomStore } from "@/store/showroomStore";

export function Showroom() {
  const isMobile = useIsMobile();
  const reducedMotion = useReducedMotion();
  const webgl = useWebGLSupport();

  useEffect(() => {
    showroomStore.setIsMobile(isMobile);
  }, [isMobile]);

  useEffect(() => {
    setReducedMotionPreference(reducedMotion);
  }, [reducedMotion]);

  useEffect(() => {
    if (webgl === "supported") {
      showroomStore.setWebglSupported(true);
      preloadShowroomAssets(isMobile);
    } else if (webgl === "unsupported") {
      showroomStore.setWebglSupported(false);
      showroomStore.setReady(true);
      showroomStore.setLoadProgress(100);
    }
  }, [webgl, isMobile]);

  useEffect(() => {
    if (webgl !== "supported") return;
    const timer = window.setTimeout(() => {
      showroomStore.setReady(true);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [webgl]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  if (webgl === "unsupported") {
    return <WebGLFallback />;
  }

  if (webgl === "checking") {
    return <div className="showroom-canvas" aria-hidden />;
  }

  return (
    <div className="showroom-canvas">
      <Canvas
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.25] : [1, 2]}
        camera={{
          position: isMobile ? [0.12, 1.42, 4.55] : [0.2, 1.55, 5.4],
          fov: isMobile ? 54 : 48,
          near: 0.1,
          far: isMobile ? 28 : 40,
        }}
        gl={{
          antialias: !isMobile,
          toneMappingExposure: 1.05,
          powerPreference: isMobile ? "low-power" : "high-performance",
          stencil: false,
        }}
        performance={{ min: isMobile ? 0.5 : 0.7 }}
        style={{ touchAction: "none" }}
        onCreated={({ gl }) => {
          gl.domElement.style.touchAction = "none";
          gl.setClearColor("#E6DCCE");
          window.setTimeout(() => {
            if (showroomStore.getSnapshot().loadProgress < 15) {
              showroomStore.setLoadProgress(18);
            }
          }, 200);
        }}
      >
        <Suspense fallback={<LoadingTracker />}>
          <LoadingTracker />
          <ShowroomScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
