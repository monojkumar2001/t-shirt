"use client";

import { useMemo } from "react";
import { ProductCard3D } from "@/components/products/ProductCard3D";
import { BrassHanger, BrassRail } from "@/components/showroom/DisplayFixtures";
import { PRODUCTS } from "@/data/products";

export function ClothingDisplay() {
  const clothing = useMemo(
    () => PRODUCTS.filter((product) => product.category === "clothing"),
    [],
  );

  return (
    <group>
      <BrassRail />
      {clothing.map((product) => {
        const { width, height } = product.model;
        return (
          <ProductCard3D
            key={product.id}
            product={product}
            position={[product.position[0], 1.7, -2.05]}
            hoverOffset={[0, 0.02, 0.14]}
            selectOffset={[0, 0.04, 0.22]}
            billboardPosition={[0, -0.22, 0.03]}
            hitBox={[width + 0.08, height + 0.2, 0.22]}
            hitBoxPosition={[0, -0.15, 0.04]}
            labelPosition={[0, -height * 0.55 - 0.18, 0.12]}
            labelColor="#F7F3EC"
            labelFontSize={0.06}
          >
            <BrassHanger />
          </ProductCard3D>
        );
      })}
    </group>
  );
}
