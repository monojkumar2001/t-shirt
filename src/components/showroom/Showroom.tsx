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
      showroomStore.setLoadProgress(8);
      preloadShowroomAssets(isMobile);
    } else if (webgl === "unsupported") {
      showroomStore.setWebglSupported(false);
      showroomStore.setReady(true);
      showroomStore.setLoadProgress(100);
    }
  }, [webgl, isMobile]);

  useEffect(() => {
    if (webgl !== "supported") return;

    const steps = [
      window.setTimeout(() => showroomStore.setLoadProgress(35), 400),
      window.setTimeout(() => showroomStore.setLoadProgress(62), 1100),
      window.setTimeout(() => showroomStore.setLoadProgress(88), 2200),
      window.setTimeout(() => {
        showroomStore.setLoadProgress(100);
        showroomStore.setReady(true);
      }, 3200),
    ];

    return () => steps.forEach((id) => window.clearTimeout(id));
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
          const canvas = gl.domElement;
          canvas.style.touchAction = "none";
          canvas.tabIndex = 0;
          canvas.setAttribute("role", "application");
          canvas.setAttribute(
            "aria-label",
            "3D showroom. Drag or use arrow keys to look around. Alt + Left or Right changes section.",
          );
          gl.setClearColor("#E6DCCE");
          window.setTimeout(() => {
            if (showroomStore.getSnapshot().loadProgress < 15) {
              showroomStore.setLoadProgress(18);
            }
          }, 200);
        }}
      >
        <LoadingTracker />
        <Suspense fallback={null}>
          <ShowroomScene />
        </Suspense>
      </Canvas>
    </div>
  );
}
