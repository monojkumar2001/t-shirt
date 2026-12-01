"use client";

import { Suspense } from "react";
import { ProductBillboard } from "@/components/showroom/ProductBillboard";

export function Mannequin() {
  return (
    <group position={[-2.45, 0, 1.85]} rotation={[0, 0.55, 0]}>
      {/* Layered wood pedestal */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.38, 0.08, 28]} />
        <meshStandardMaterial color="#B89A72" roughness={0.48} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.32, 0.05, 28]} />
        <meshStandardMaterial color="#C4A574" roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Brass rim */}
      <mesh position={[0, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.31, 0.012, 10, 36]} />
        <meshStandardMaterial color="#C4A35A" metalness={0.88} roughness={0.25} />
      </mesh>

      {/* Fashion mannequin cutout */}
      <group position={[0, 1.18, 0.02]}>
        <Suspense fallback={null}>
          <ProductBillboard
            src="/assets/image/mannequin.webp"
            width={0.95}
            height={2.05}
          />
        </Suspense>
      </group>
    </group>
  );
}
