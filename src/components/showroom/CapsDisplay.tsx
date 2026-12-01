"use client";

import { useMemo } from "react";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { PegHook } from "@/components/showroom/DisplayFixtures";
import { PRODUCTS } from "@/data/products";

export function CapsDisplay() {
  const caps = useMemo(
    () => PRODUCTS.filter((product) => product.category === "caps"),
    [],
  );

  return (
    <group>
      <mesh position={[-3.92, 1.55, 0.15]} receiveShadow>
        <boxGeometry args={[0.06, 2.35, 2.55]} />
        <meshStandardMaterial color="#C9B79F" roughness={0.88} />
      </mesh>
      <mesh position={[-3.885, 1.55, 0.15]}>
        <boxGeometry args={[0.02, 2.42, 2.62]} />
        <meshStandardMaterial color="#B89A72" roughness={0.55} metalness={0.08} />
      </mesh>

      {Array.from({ length: 10 }).map((_, row) =>
        Array.from({ length: 7 }).map((__, col) => (
          <mesh
            key={`${row}-${col}`}
            position={[-3.88, 2.55 - row * 0.24, 1.25 - col * 0.38]}
          >
            <cylinderGeometry args={[0.013, 0.013, 0.035, 10]} />
            <meshStandardMaterial color="#A89478" roughness={1} />
          </mesh>
        )),
      )}

      {caps.map((product) => {
        const { width, height } = product.model;
        return (
          <ProductCard3D
            key={product.id}
            product={product}
            position={[-3.3, product.position[1], product.position[2]]}
            rotation={[0, Math.PI / 2, 0]}
            hoverOffset={[0, 0.01, 0.16]}
            selectOffset={[0, 0.02, 0.24]}
            hitBox={[width + 0.08, height + 0.08, 0.25]}
            labelPosition={[0, -height * 0.55 - 0.08, 0.05]}
            labelColor="#2A2A28"
            labelFontSize={0.05}
          >
            <PegHook />
          </ProductCard3D>
        );
      })}
    </group>
  );
}
