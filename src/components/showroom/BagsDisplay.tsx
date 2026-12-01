"use client";

import { useMemo } from "react";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { WoodShelf } from "@/components/showroom/DisplayFixtures";
import { PRODUCTS } from "@/data/products";

const SHELF_Y = [1.5, 0.75];
const SHELF_Z = [-1.45, -2.05, -2.55];

export function BagsDisplay() {
  const bags = useMemo(
    () => PRODUCTS.filter((product) => product.category === "bags"),
    [],
  );

  return (
    <group>
      <mesh position={[3.92, 1.4, -2.0]} receiveShadow>
        <boxGeometry args={[0.08, 2.05, 1.9]} />
        <meshStandardMaterial color="#2A2A28" roughness={0.88} />
      </mesh>
      <mesh position={[3.875, 1.4, -2.0]}>
        <boxGeometry args={[0.02, 2.1, 1.95]} />
        <meshStandardMaterial color="#3A3A36" roughness={0.75} />
      </mesh>

      {SHELF_Y.map((y) =>
        SHELF_Z.map((z) => (
          <WoodShelf key={`${y}-${z}`} position={[3.55, y, z]} />
        )),
      )}

      {bags.map((product) => {
        const { width, height } = product.model;
        return (
          <ProductCard3D
            key={product.id}
            product={product}
            position={[3.4, product.position[1], product.position[2]]}
            hoverOffset={[-0.18, 0.02, 0]}
            selectOffset={[-0.28, 0.04, 0]}
            hitBox={[width + 0.08, height + 0.1, 0.28]}
            hitBoxPosition={[0, 0.05, 0]}
            labelPosition={[0, -height * 0.55 - 0.08, 0]}
            labelColor="#F7F3EC"
            labelFontSize={0.05}
          >
            <mesh
              position={[0, -height * 0.42, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <circleGeometry args={[0.14, 20]} />
              <meshBasicMaterial color="#000000" transparent opacity={0.16} />
            </mesh>
          </ProductCard3D>
        );
      })}
    </group>
  );
}
