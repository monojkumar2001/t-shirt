"use client";

import { Suspense, useLayoutEffect } from "react";
import { useTexture } from "@react-three/drei";
import { configureShowroomTexture } from "@/lib/textureSetup";

function PosterFrame({
  src,
  position,
  rotation = [0, 0, 0],
  width = 0.72,
  height = 1.02,
}: {
  src: string;
  position: [number, number, number];
  rotation?: [number, number, number];
  width?: number;
  height?: number;
}) {
  const texture = useTexture(src);

  useLayoutEffect(() => {
    configureShowroomTexture(texture, 4);
  }, [texture]);

  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.01]}>
        <boxGeometry args={[width + 0.06, height + 0.06, 0.025]} />
        <meshStandardMaterial color="#C4A35A" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh>
        <boxGeometry args={[width, height, 0.02]} />
        <meshStandardMaterial color="#F4EEE4" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0, 0.015]}>
        <planeGeometry args={[width * 0.9, height * 0.9]} />
        <meshStandardMaterial map={texture} roughness={0.7} />
      </mesh>
    </group>
  );
}

export function Posters() {
  return (
    <group>
      <Suspense fallback={null}>
        <PosterFrame
          src="/assets/image/poster-1.webp"
          position={[-3.95, 2.2, -1.35]}
          rotation={[0, Math.PI / 2, 0]}
          width={0.55}
          height={0.75}
        />
        <PosterFrame
          src="/assets/image/poster-2.webp"
          position={[-3.95, 2.2, 1.55]}
          rotation={[0, Math.PI / 2, 0]}
          width={0.55}
          height={0.75}
        />
        <PosterFrame
          src="/assets/image/poster-3.webp"
          position={[1.55, 2.45, -2.36]}
          width={0.7}
          height={0.55}
        />
        <PosterFrame
          src="/assets/image/poster-4.webp"
          position={[2.45, 2.45, -2.36]}
          width={0.55}
          height={0.75}
        />
      </Suspense>
    </group>
  );
}
