import type { CameraPreset, Product, ShowroomCategory } from "@/types";

export const CATEGORY_ORDER: ShowroomCategory[] = [
  "all",
  "clothing",
  "caps",
  "shoes",
  "bags",
];

export const CAMERA_PRESETS: Record<ShowroomCategory, CameraPreset> = {
  all: {
    position: [0.2, 1.55, 5.4],
    target: [0.1, 1.15, 0],
    fov: 48,
  },
  clothing: {
    position: [0.05, 1.5, 4.05],
    target: [0, 1.42, -2.15],
    fov: 40,
  },
  caps: {
    position: [-1.2, 1.55, 1.05],
    target: [-3.45, 1.5, 0.15],
    fov: 36,
  },
  shoes: {
    position: [1.55, 1.42, 2.05],
    target: [3.5, 1.28, 0.25],
    fov: 36,
  },
  bags: {
    position: [1.45, 1.48, -0.25],
    target: [3.45, 1.35, -2.0],
    fov: 36,
  },
};

/** Closer framing + wider FOV for handheld screens. */
export const MOBILE_CAMERA_PRESETS: Record<ShowroomCategory, CameraPreset> = {
  all: {
    position: [0.12, 1.42, 4.55],
    target: [0.08, 1.12, 0],
    fov: 54,
  },
  clothing: {
    position: [0.02, 1.42, 3.35],
    target: [0, 1.38, -2.05],
    fov: 46,
  },
  caps: {
    position: [-0.85, 1.48, 0.85],
    target: [-3.35, 1.48, 0.15],
    fov: 42,
  },
  shoes: {
    position: [1.15, 1.35, 1.65],
    target: [3.4, 1.25, 0.25],
    fov: 42,
  },
  bags: {
    position: [1.05, 1.4, -0.15],
    target: [3.35, 1.32, -2.0],
    fov: 42,
  },
};

/** Keep the camera inside the boutique volume. */
export const CAMERA_BOUNDS = {
  min: [-2.95, 0.9, -0.85] as [number, number, number],
  max: [2.95, 2.5, 5.85] as [number, number, number],
};

export const CAMERA_ORBIT_LIMITS = {
  yaw: 0.55,
  pitchMin: -0.22,
  pitchMax: 0.18,
  phiMin: 0.28,
  phiMax: Math.PI / 2.05,
};

export const CAMERA_ZOOM = {
  minDistance: 0.95,
  maxDistance: 6.4,
  wheelFactor: 0.0018,
  pinchFactor: 0.012,
};

/** Horizontal flick thresholds for category swipe on touch. */
export const CATEGORY_SWIPE = {
  minDistance: 72,
  maxDurationMs: 420,
  ratio: 1.75,
};

export function getCategoryPreset(
  category: ShowroomCategory,
  isMobile = false,
): CameraPreset {
  return isMobile
    ? MOBILE_CAMERA_PRESETS[category]
    : CAMERA_PRESETS[category];
}

export function getAdjacentCategory(
  current: ShowroomCategory,
  direction: -1 | 1,
): ShowroomCategory {
  const index = CATEGORY_ORDER.indexOf(current);
  const next = Math.min(
    CATEGORY_ORDER.length - 1,
    Math.max(0, index + direction),
  );
  return CATEGORY_ORDER[next];
}

export function getProductFocusPreset(
  product: Product,
  isMobile = false,
): CameraPreset {
  const [x, y, z] = product.position;
  const closer = isMobile ? 0.85 : 1;
  // Desktop panel sits on the right — bias framing so the product stays clear
  const panelBiasX = isMobile ? 0 : -0.35;

  switch (product.category) {
    case "clothing":
      return {
        position: [
          x + panelBiasX * 0.4,
          Math.min(y + 0.08, 2.1),
          Math.min(z + 1.55 * closer, isMobile ? 0.85 : 1.35),
        ],
        target: [x + panelBiasX * 0.15, y - 0.08, z],
        fov: isMobile ? 36 : 34,
      };
    case "caps":
      return {
        position: [Math.min(x + 1.35 * closer, -1.45), y, z + panelBiasX * 0.2],
        target: [x, y, z],
        fov: isMobile ? 34 : 32,
      };
    case "shoes":
      return {
        position: [
          Math.max(x - 1.55 * closer, 1.35),
          y + 0.08,
          z + panelBiasX * 0.25,
        ],
        target: [x, y + 0.02, z],
        fov: isMobile ? 34 : 32,
      };
    case "bags":
      return {
        position: [
          Math.max(x - 1.55 * closer, 1.3),
          y + 0.06,
          z + 0.15 + panelBiasX * 0.2,
        ],
        target: [x, y, z],
        fov: isMobile ? 34 : 32,
      };
    default:
      return getCategoryPreset("all", isMobile);
  }
}

export function clampCameraPosition(
  x: number,
  y: number,
  z: number,
): [number, number, number] {
  return [
    Math.min(CAMERA_BOUNDS.max[0], Math.max(CAMERA_BOUNDS.min[0], x)),
    Math.min(CAMERA_BOUNDS.max[1], Math.max(CAMERA_BOUNDS.min[1], y)),
    Math.min(CAMERA_BOUNDS.max[2], Math.max(CAMERA_BOUNDS.min[2], z)),
  ];
}
