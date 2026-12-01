"use client";

import { useLayoutEffect, useRef } from "react";
import type { SpotLight } from "three";
import { useIsMobile } from "@/hooks/useMediaQuery";

function AimedSpot({
  position,
  target,
  intensity,
  angle = 0.4,
  castShadow = false,
}: {
  position: [number, number, number];
  target: [number, number, number];
  intensity: number;
  angle?: number;
  castShadow?: boolean;
}) {
  const lightRef = useRef<SpotLight>(null);

  useLayoutEffect(() => {
    if (!lightRef.current) return;
    lightRef.current.target.position.set(...target);
    lightRef.current.target.updateMatrixWorld();
  }, [target]);

  return (
    <spotLight
      ref={lightRef}
      position={position}
      angle={angle}
      penumbra={0.7}
      intensity={intensity}
      color="#FFF0D8"
      castShadow={castShadow}
      distance={8}
    />
  );
}

export function ShowroomLighting() {
  const isMobile = useIsMobile();
  const shadowMapSize = isMobile ? 512 : 2048;

  return (
    <>
      <ambientLight intensity={isMobile ? 0.55 : 0.42} color="#FFF2E0" />
      <hemisphereLight
        intensity={isMobile ? 0.42 : 0.35}
        color="#FFE8C8"
        groundColor="#8A7A62"
      />

      <directionalLight
        castShadow={!isMobile}
        position={[2.5, 5.5, 2]}
        intensity={isMobile ? 0.9 : 1.05}
        color="#FFE4C4"
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-camera-far={18}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0002}
      />

      <AimedSpot
        position={[-1.4, 3.05, -1.2]}
        target={[-1.2, 1.2, -2.05]}
        angle={0.38}
        intensity={isMobile ? 14 : 28}
        castShadow={!isMobile}
      />
      <AimedSpot
        position={[1.3, 3.05, -1.2]}
        target={[1.2, 1.2, -2.05]}
        angle={0.38}
        intensity={isMobile ? 14 : 28}
      />

      {!isMobile && (
        <>
          <AimedSpot
            position={[-2.2, 2.9, 0.3]}
            target={[-3.3, 1.5, 0.2]}
            angle={0.5}
            intensity={20}
          />
          <AimedSpot
            position={[2.2, 2.9, 0.2]}
            target={[3.3, 1.4, 0]}
            angle={0.55}
            intensity={22}
          />
        </>
      )}

      <pointLight
        position={[0, 2.4, 1.2]}
        intensity={isMobile ? 5.5 : 4}
        color="#FFDDB8"
        distance={8}
      />
    </>
  );
}
