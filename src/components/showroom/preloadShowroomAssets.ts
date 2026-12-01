import { useTexture } from "@react-three/drei";
import { PRODUCTS } from "@/data/products";

const SCENE_IMAGES = [
  "/assets/image/mannequin.webp",
  "/assets/image/poster-1.webp",
  "/assets/image/poster-2.webp",
  "/assets/image/poster-3.webp",
  "/assets/image/poster-4.webp",
];

function imagesForCategory(category: (typeof PRODUCTS)[number]["category"]) {
  return PRODUCTS.filter((product) => product.category === category).map(
    (product) => product.model.src,
  );
}

/**
 * Warm the texture cache. On mobile, prioritize clothing + scene first and
 * defer side-wall product maps so the first paint stays light.
 */
export function preloadShowroomAssets(isMobile = false) {
  const priority = [
    ...SCENE_IMAGES,
    ...imagesForCategory("clothing").slice(0, isMobile ? 8 : undefined),
  ];

  useTexture.preload(priority);

  if (isMobile) {
    window.setTimeout(() => {
      useTexture.preload([
        ...imagesForCategory("clothing").slice(8),
        ...imagesForCategory("caps"),
      ]);
    }, 900);
    window.setTimeout(() => {
      useTexture.preload([
        ...imagesForCategory("shoes"),
        ...imagesForCategory("bags"),
      ]);
    }, 1800);
    return;
  }

  useTexture.preload([
    ...imagesForCategory("caps"),
    ...imagesForCategory("shoes"),
    ...imagesForCategory("bags"),
    ...imagesForCategory("clothing").slice(8),
  ]);
}
