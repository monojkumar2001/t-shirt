"use client";

import { useMemo } from "react";
import { Text } from "@react-three/drei";
import * as THREE from "three";

const WALL_BEIGE = "#D2C4B2";
const WALL_CHARCOAL = "#2A2A28";
const FLOOR = "#C8B89A";
const CEILING = "#E6DCCE";
const WOOD = "#B89A72";
const BRASS = "#C4A35A";

function createNoiseTexture(base: string, variance = 18) {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const color = new THREE.Color(base);
  const image = ctx.createImageData(size, size);

  for (let i = 0; i < size * size; i += 1) {
    const n = (Math.random() - 0.5) * variance;
    const r = Math.min(255, Math.max(0, Math.round(color.r * 255 + n)));
    const g = Math.min(255, Math.max(0, Math.round(color.g * 255 + n)));
    const b = Math.min(255, Math.max(0, Math.round(color.b * 255 + n)));
    const idx = i * 4;
    image.data[idx] = r;
    image.data[idx + 1] = g;
    image.data[idx + 2] = b;
    image.data[idx + 3] = 255;
  }

  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createFloorTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = FLOOR;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const noise = (Math.random() - 0.5) * 16;
      const shade = 200 + noise;
      ctx.fillStyle = `rgba(${shade}, ${shade - 18}, ${shade - 40}, 0.08)`;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  ctx.strokeStyle = "rgba(120, 95, 60, 0.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i += 1) {
    const p = (i / 8) * size;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function Room() {
  const beigeMap = useMemo(() => createNoiseTexture(WALL_BEIGE, 12), []);
  const charcoalMap = useMemo(() => createNoiseTexture(WALL_CHARCOAL, 10), []);
  const floorMap = useMemo(() => createFloorTexture(), []);

  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial
          map={floorMap ?? undefined}
          color={FLOOR}
          roughness={0.72}
          metalness={0.04}
        />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.2, 0]}>
        <planeGeometry args={[10, 8]} />
        <meshStandardMaterial color={CEILING} roughness={0.95} />
      </mesh>

      {/* Back charcoal wall */}
      <mesh position={[0, 1.6, -2.45]} receiveShadow>
        <boxGeometry args={[8.2, 3.2, 0.12]} />
        <meshStandardMaterial
          map={charcoalMap ?? undefined}
          color={WALL_CHARCOAL}
          roughness={0.9}
        />
      </mesh>

      {/* Left beige wall */}
      <mesh position={[-4.05, 1.6, 0.1]} receiveShadow>
        <boxGeometry args={[0.12, 3.2, 5.2]} />
        <meshStandardMaterial
          map={beigeMap ?? undefined}
          color={WALL_BEIGE}
          roughness={0.88}
        />
      </mesh>

      {/* Right beige wall */}
      <mesh position={[4.05, 1.6, 0.1]} receiveShadow>
        <boxGeometry args={[0.12, 3.2, 5.2]} />
        <meshStandardMaterial
          map={beigeMap ?? undefined}
          color={WALL_BEIGE}
          roughness={0.88}
        />
      </mesh>

      {/* Front soft wall (open feeling, short) */}
      <mesh position={[0, 1.6, 3.85]}>
        <boxGeometry args={[8.2, 3.2, 0.08]} />
        <meshStandardMaterial color="#E4D8C8" roughness={1} transparent opacity={0.15} />
      </mesh>

      {/* Wooden base platforms */}
      <mesh position={[0, 0.08, -2.15]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 0.16, 0.55]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} metalness={0.08} />
      </mesh>
      <mesh position={[-3.55, 0.08, 0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.16, 3.4]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} metalness={0.08} />
      </mesh>
      <mesh position={[3.55, 0.08, 0.1]} castShadow receiveShadow>
        <boxGeometry args={[0.55, 0.16, 3.6]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} metalness={0.08} />
      </mesh>

      {/* Ceiling light cove strips */}
      <mesh position={[0, 3.12, -2.2]}>
        <boxGeometry args={[6.5, 0.04, 0.08]} />
        <meshStandardMaterial
          color="#FFF8EE"
          emissive="#FFF1D8"
          emissiveIntensity={0.85}
        />
      </mesh>
      <mesh position={[-3.75, 3.12, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[3.8, 0.04, 0.08]} />
        <meshStandardMaterial
          color="#FFF8EE"
          emissive="#FFF1D8"
          emissiveIntensity={0.7}
        />
      </mesh>
      <mesh position={[3.75, 3.12, 0.1]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[3.8, 0.04, 0.08]} />
        <meshStandardMaterial
          color="#FFF8EE"
          emissive="#FFF1D8"
          emissiveIntensity={0.7}
        />
      </mesh>

      <Text
        position={[-1.55, 2.58, -2.36]}
        fontSize={0.32}
        letterSpacing={0.18}
        color="#F7F3EC"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.004}
        outlineColor="#1A1A18"
      >
        VITRINE
      </Text>

      {/* Corner brass trim accents */}
      <mesh position={[-3.98, 1.5, -2.35]}>
        <cylinderGeometry args={[0.02, 0.02, 3, 12]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh position={[3.98, 1.5, -2.35]}>
        <cylinderGeometry args={[0.02, 0.02, 3, 12]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.28} />
      </mesh>
    </group>
  );
}
