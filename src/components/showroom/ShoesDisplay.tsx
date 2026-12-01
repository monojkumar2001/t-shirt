"use client";

import { useMemo } from "react";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { GlassShelf } from "@/components/showroom/DisplayFixtures";
import { PRODUCTS } from "@/data/products";

const SHELF_Y = [1.8, 1.15, 0.5];
const SHELF_Z = [1.35, 0.8, 0.25, -0.3, -0.85];

export function ShoesDisplay() {
  const shoes = useMemo(
    () => PRODUCTS.filter((product) => product.category === "shoes"),
    [],
  );

  return (
    <group>
      <mesh position={[3.92, 1.35, 0.25]} receiveShadow>
        <boxGeometry args={[0.08, 2.45, 2.95]} />
        <meshStandardMaterial color="#1C1C1A" roughness={0.85} />
      </mesh>
      <mesh position={[3.875, 1.35, 0.25]}>
        <boxGeometry args={[0.02, 2.5, 3.0]} />
        <meshStandardMaterial color="#2A2A28" roughness={0.7} />
      </mesh>

      {SHELF_Y.map((y) =>
        SHELF_Z.map((z) => (
          <GlassShelf key={`${y}-${z}`} position={[3.55, y, z]} />
        )),
      )}

      {shoes.map((product) => {
        const { width, height } = product.model;
        return (
          <ProductCard3D
            key={product.id}
            product={product}
            position={[3.45, product.position[1], product.position[2]]}
            hoverOffset={[-0.18, 0.02, 0]}
            selectOffset={[-0.28, 0.04, 0]}
            hitBox={[width + 0.08, height + 0.1, 0.28]}
            hitBoxPosition={[0, 0.06, 0]}
            labelPosition={[0, -height * 0.55 - 0.06, 0]}
            labelColor="#F7F3EC"
            labelFontSize={0.048}
            labelMaxWidth={0.7}
          >
            <mesh
              position={[0, -height * 0.42, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <circleGeometry args={[0.12, 20]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.18} />
            </mesh>
          </ProductCard3D>
        );
      })}
    </group>
  );
}
