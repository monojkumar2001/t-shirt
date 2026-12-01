"use client";

import { useLayoutEffect } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { useShowroomStore } from "@/store/showroomStore";

type ProductBillboardProps = {
  src: string;
  width?: number;
  height?: number;
  tint?: string;
  opacity?: number;
};

export function ProductBillboard({
  src,
  width = 0.55,
  height = 0.75,
  tint = "#ffffff",
  opacity = 1,
}: ProductBillboardProps) {
  const texture = useTexture(src);
  const { isMobile } = useShowroomStore();

  useLayoutEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = isMobile ? 2 : 8;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.needsUpdate = true;
  }, [texture, isMobile]);

  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        map={texture}
        color={tint}
        transparent
        opacity={opacity}
        alphaTest={0.15}
        roughness={0.78}
        metalness={0.02}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
