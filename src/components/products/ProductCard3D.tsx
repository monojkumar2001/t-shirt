"use client";

import {
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { Text } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { ProductBillboard } from "@/components/showroom/ProductBillboard";
import { motionDuration, motionEase } from "@/lib/motion";
import {
  getProductDisplaySrc,
  getProductMaterialTint,
  showroomStore,
  useShowroomStore,
} from "@/store/showroomStore";
import type { Product } from "@/types";

export type ProductCard3DHandlers = {
  onHover: (productId: string | null) => void;
  onSelect: (productId: string) => void;
};

export function createProductCardHandlers(
  hover: (id: string | null) => void,
  select: (id: string) => void,
): ProductCard3DHandlers {
  return {
    onHover: hover,
    onSelect: select,
  };
}

type ProductCard3DProps = {
  product: Product;
  /** Resting world position */
  position: [number, number, number];
  rotation?: [number, number, number];
  /** Local-space nudge applied on hover (toward shopper) */
  hoverOffset?: [number, number, number];
  /** Extra nudge when selected */
  selectOffset?: [number, number, number];
  billboardPosition?: [number, number, number];
  hitBox?: [number, number, number];
  hitBoxPosition?: [number, number, number];
  labelPosition?: [number, number, number];
  labelColor?: string;
  labelMaxWidth?: number;
  labelFontSize?: number;
  showLabelWhenIdle?: boolean;
  children?: ReactNode;
};

export function ProductCard3D({
  product,
  position,
  rotation = [0, 0, 0],
  hoverOffset = [0, 0, 0.12],
  selectOffset = [0, 0, 0.18],
  billboardPosition = [0, 0, 0],
  hitBox,
  hitBoxPosition = [0, 0, 0],
  labelPosition,
  labelColor = "#F7F3EC",
  labelMaxWidth = 0.9,
  labelFontSize = 0.055,
  showLabelWhenIdle = false,
  children,
}: ProductCard3DProps) {
  const { hoveredProductId, selectedProductId, productColors } =
    useShowroomStore();
  const { invalidate } = useThree();
  const motionRef = useRef<THREE.Group>(null);
  const highlightRef = useRef<THREE.MeshStandardMaterial>(null);
  const prevSelected = useRef(false);

  const isHovered = hoveredProductId === product.id;
  const isSelected = selectedProductId === product.id;
  const isActive = isHovered || isSelected;

  const colorId = productColors[product.id] ?? product.colors[0]?.id ?? "";
  const tint = useMemo(
    () => getProductMaterialTint(product, colorId),
    [product, colorId],
  );
  const displaySrc = useMemo(
    () => getProductDisplaySrc(product, colorId),
    [product, colorId],
  );

  const ox = isSelected
    ? selectOffset[0]
    : isHovered
      ? hoverOffset[0]
      : 0;
  const oy = isSelected
    ? selectOffset[1]
    : isHovered
      ? hoverOffset[1]
      : 0;
  const oz = isSelected
    ? selectOffset[2]
    : isHovered
      ? hoverOffset[2]
      : 0;
  const targetScale = isSelected ? 1.08 : isHovered ? 1.045 : 1;

  const resolvedHitBox =
    hitBox ??
    ([
      product.model.width + 0.1,
      product.model.height + 0.12,
      0.26,
    ] as [number, number, number]);

  const resolvedLabelPosition =
    labelPosition ??
    ([0, -product.model.height * 0.55 - 0.08, 0.06] as [
      number,
      number,
      number,
    ]);

  useEffect(() => {
    const group = motionRef.current;
    if (!group) return;

    const posTween = gsap.to(group.position, {
      x: ox,
      y: oy,
      z: oz,
      duration: motionDuration(0.38),
      ease: motionEase("power3.out"),
      overwrite: "auto",
      onUpdate: () => invalidate(),
    });

    const justSelected = isSelected && !prevSelected.current;
    prevSelected.current = isSelected;

    const scaleTween = justSelected
      ? gsap.fromTo(
          group.scale,
          { x: 0.96, y: 0.96, z: 0.96 },
          {
            x: targetScale,
            y: targetScale,
            z: targetScale,
            duration: motionDuration(0.48),
            ease: motionEase("back.out(1.7)"),
            overwrite: "auto",
            onUpdate: () => invalidate(),
          },
        )
      : gsap.to(group.scale, {
          x: targetScale,
          y: targetScale,
          z: targetScale,
          duration: motionDuration(0.38),
          ease: motionEase("power3.out"),
          overwrite: "auto",
          onUpdate: () => invalidate(),
        });

    return () => {
      posTween.kill();
      scaleTween.kill();
    };
  }, [ox, oy, oz, targetScale, isSelected, invalidate]);

  useEffect(() => {
    const material = highlightRef.current;
    if (!material) return;

    material.color.set(isSelected ? "#C4A35A" : "#F7F3EC");
    material.emissive.set(isSelected ? "#C4A35A" : "#FFF8EE");

    const tween = gsap.to(material, {
      opacity: isSelected ? 0.5 : isHovered ? 0.28 : 0,
      emissiveIntensity: isSelected ? 0.9 : isHovered ? 0.4 : 0,
      duration: motionDuration(0.3),
      ease: motionEase("power2.out"),
      overwrite: "auto",
      onUpdate: () => invalidate(),
    });

    return () => {
      tween.kill();
    };
  }, [isHovered, isSelected, invalidate]);

  return (
    <group position={position} rotation={rotation}>
      <group
        ref={motionRef}
        onPointerOver={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
          showroomStore.hoverProduct(product.id);
        }}
        onPointerOut={() => {
          document.body.style.cursor = "auto";
          showroomStore.hoverProduct(null);
        }}
        onClick={(event) => {
          event.stopPropagation();
          showroomStore.selectProduct(product.id);
        }}
      >
        <mesh position={hitBoxPosition}>
          <boxGeometry args={resolvedHitBox} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>

        <mesh position={[billboardPosition[0], billboardPosition[1], billboardPosition[2] - 0.02]}>
          <planeGeometry
            args={[product.model.width * 1.1, product.model.height * 1.1]}
          />
          <meshStandardMaterial
            ref={highlightRef}
            color="#F7F3EC"
            emissive="#FFF8EE"
            emissiveIntensity={0}
            transparent
            opacity={0}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {children}

        <group position={billboardPosition}>
          <Suspense fallback={null}>
            <ProductBillboard
              src={displaySrc}
              width={product.model.width}
              height={product.model.height}
              tint={tint}
            />
          </Suspense>
        </group>

        {(isActive || showLabelWhenIdle) && (
          <Text
            position={resolvedLabelPosition}
            fontSize={labelFontSize}
            color={labelColor}
            anchorX="center"
            anchorY="middle"
            maxWidth={labelMaxWidth}
            outlineWidth={0.003}
            outlineColor="#1A1814"
          >
            {`${product.title}  ·  $${product.price}`}
          </Text>
        )}
      </group>
    </group>
  );
}
