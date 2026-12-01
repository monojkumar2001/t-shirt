"use client";

const BRASS = "#C4A35A";
const WOOD = "#D7C2A0";
const WOOD_DARK = "#B89A72";

/** Premium brass clothing hanger */
export function BrassHanger() {
  return (
    <group>
      {/* Hook over rail */}
      <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.048, 0.008, 10, 20, Math.PI]} />
        <meshStandardMaterial color={BRASS} metalness={0.92} roughness={0.22} />
      </mesh>
      {/* Neck */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.007, 0.007, 0.06, 10]} />
        <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
      </mesh>
      {/* Wooden shoulder bar */}
      <mesh position={[0, 0.33, 0]} castShadow>
        <boxGeometry args={[0.4, 0.022, 0.028]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* Shoulder tips */}
      <mesh position={[-0.2, 0.3, 0]} rotation={[0, 0, 0.45]} castShadow>
        <boxGeometry args={[0.018, 0.08, 0.02]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} />
      </mesh>
      <mesh position={[0.2, 0.3, 0]} rotation={[0, 0, -0.45]} castShadow>
        <boxGeometry args={[0.018, 0.08, 0.02]} />
        <meshStandardMaterial color={WOOD} roughness={0.55} />
      </mesh>
    </group>
  );
}

/** Caps pegboard brass hook */
export function PegHook() {
  return (
    <group>
      <mesh position={[0, 0.14, -0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 0.18, 10]} />
        <meshStandardMaterial color={BRASS} metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.14, 0.03]} castShadow>
        <sphereGeometry args={[0.016, 12, 12]} />
        <meshStandardMaterial color={BRASS} metalness={0.88} roughness={0.24} />
      </mesh>
    </group>
  );
}

/** Floating glass shelf for shoes */
export function GlassShelf({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.44, 0.016, 0.3]} />
        <meshPhysicalMaterial
          color="#EAF2FF"
          transmission={0.55}
          transparent
          opacity={0.55}
          roughness={0.12}
          metalness={0.08}
          thickness={0.2}
        />
      </mesh>
      {/* Brass shelf brackets */}
      <mesh position={[-0.16, -0.04, -0.1]}>
        <boxGeometry args={[0.02, 0.08, 0.04]} />
        <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.28} />
      </mesh>
      <mesh position={[0.16, -0.04, -0.1]}>
        <boxGeometry args={[0.02, 0.08, 0.04]} />
        <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.28} />
      </mesh>
    </group>
  );
}

/** Premium wood floating shelf for bags */
export function WoodShelf({
  position,
}: {
  position: [number, number, number];
}) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.028, 0.34]} />
        <meshStandardMaterial color={WOOD_DARK} roughness={0.5} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.05, -0.12]}>
        <boxGeometry args={[0.36, 0.08, 0.02]} />
        <meshStandardMaterial color={BRASS} metalness={0.85} roughness={0.28} />
      </mesh>
    </group>
  );
}

/** Brass clothing rail with end caps and wall supports */
export function BrassRail({
  length = 6.5,
  position = [0, 2.12, -2.08] as [number, number, number],
}) {
  const half = length / 2;
  const supports = [-half + 0.25, -half / 2, half / 2, half - 0.25];

  return (
    <group position={position}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, length, 20]} />
        <meshStandardMaterial color={BRASS} metalness={0.94} roughness={0.2} />
      </mesh>
      {/* End caps */}
      <mesh position={[-half, 0, 0]} castShadow>
        <sphereGeometry args={[0.032, 14, 14]} />
        <meshStandardMaterial color={BRASS} metalness={0.94} roughness={0.2} />
      </mesh>
      <mesh position={[half, 0, 0]} castShadow>
        <sphereGeometry args={[0.032, 14, 14]} />
        <meshStandardMaterial color={BRASS} metalness={0.94} roughness={0.2} />
      </mesh>
      {supports.map((x) => (
        <mesh key={x} position={[x, 0, -0.2]} castShadow>
          <boxGeometry args={[0.04, 0.04, 0.36]} />
          <meshStandardMaterial color={BRASS} metalness={0.9} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}
