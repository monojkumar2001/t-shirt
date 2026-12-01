"use client";

import { lazy, Suspense, useMemo } from "react";
import { ContactShadows } from "@react-three/drei";
import { CameraController } from "@/components/showroom/CameraController";
import { Mannequin } from "@/components/showroom/Mannequin";
import { Posters } from "@/components/showroom/Posters";
import { Room } from "@/components/showroom/Room";
import { ShowroomLighting } from "@/components/showroom/ShowroomLighting";
import { useShowroomStore } from "@/store/showroomStore";

const ClothingDisplay = lazy(() =>
  import("@/components/showroom/ClothingDisplay").then((mod) => ({
    default: mod.ClothingDisplay,
  })),
);
const CapsDisplay = lazy(() =>
  import("@/components/showroom/CapsDisplay").then((mod) => ({
    default: mod.CapsDisplay,
  })),
);
const ShoesDisplay = lazy(() =>
  import("@/components/showroom/ShoesDisplay").then((mod) => ({
    default: mod.ShoesDisplay,
  })),
);
const BagsDisplay = lazy(() =>
  import("@/components/showroom/BagsDisplay").then((mod) => ({
    default: mod.BagsDisplay,
  })),
);

export function ShowroomScene() {
  const { isMobile, category } = useShowroomStore();

  // Desktop always keeps the full boutique mounted.
  // Mobile trims distant walls while focused on a side category.
  const visible = useMemo(() => {
    if (!isMobile) {
      return { clothing: true, caps: true, shoes: true, bags: true };
    }
    if (category === "all" || category === "clothing") {
      return { clothing: true, caps: true, shoes: true, bags: true };
    }
    if (category === "caps") {
      return { clothing: true, caps: true, shoes: false, bags: false };
    }
    if (category === "shoes") {
      return { clothing: false, caps: false, shoes: true, bags: true };
    }
    return { clothing: false, caps: false, shoes: true, bags: true };
  }, [isMobile, category]);

  return (
    <>
      <color attach="background" args={["#E6DCCE"]} />
      <fog
        attach="fog"
        args={["#E6DCCE", isMobile ? 7 : 8, isMobile ? 14 : 16]}
      />
      <ShowroomLighting />
      <CameraController />
      <Room />
      <Posters />
      <Mannequin />

      <Suspense fallback={null}>
        {visible.clothing && <ClothingDisplay />}
        {visible.caps && <CapsDisplay />}
        {visible.shoes && <ShoesDisplay />}
        {visible.bags && <BagsDisplay />}
      </Suspense>

      {!isMobile && (
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.32}
          scale={12}
          blur={2.4}
          far={5}
          frames={1}
        />
      )}
    </>
  );
}
