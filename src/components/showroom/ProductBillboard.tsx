"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { configureShowroomTexture } from "@/lib/textureSetup";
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
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const { invalidate } = useThree();

  useLayoutEffect(() => {
    configureShowroomTexture(texture, isMobile ? 2 : 8);
  }, [texture, isMobile]);

  useEffect(() => {
    const material = materialRef.current;
    if (!material) return;

    const target = new THREE.Color(tint);
    const tween = gsap.to(material.color, {
      r: target.r,
      g: target.g,
      b: target.b,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
      onUpdate: () => invalidate(),
    });

    return () => {
      tween.kill();
    };
  }, [tint, invalidate]);

  return (
    <mesh>
      <planeGeometry args={[width, height]} />
      <meshStandardMaterial
        ref={materialRef}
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
