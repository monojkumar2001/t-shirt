import type { Product, ProductColor } from "@/types";

export type GallerySlide = {
  src: string;
  focus: "center" | "detail";
};

export function getProductColor(
  product: Product,
  colorId?: string | null,
): ProductColor {
  return (
    product.colors.find((color) => color.id === colorId) ??
    product.colors[0] ?? {
      id: "default",
      name: "Default",
      hex: "#ffffff",
    }
  );
}

export function getVariantImage(product: Product, colorId?: string | null) {
  const color = getProductColor(product, colorId);
  return color.image ?? product.images[0] ?? product.model.src;
}

export function getUnavailableSizes(product: Product): string[] {
  const fromFlag = product.unavailableSizes ?? [];
  const fromStock = product.sizes.filter(
    (size) => (product.stock[size] ?? 0) <= 0,
  );
  return [...new Set([...fromFlag, ...fromStock])];
}

export function getSizeStock(product: Product, size: string) {
  if (!size) return 0;
  if (getUnavailableSizes(product).includes(size)) return 0;
  return product.stock[size] ?? 0;
}

export function isSizeAvailable(product: Product, size: string) {
  return getSizeStock(product, size) > 0;
}

export function getFirstAvailableSize(product: Product) {
  return product.sizes.find((size) => isSizeAvailable(product, size)) ?? "";
}

export function getGallerySlides(
  product: Product,
  colorId?: string | null,
): GallerySlide[] {
  const active = getVariantImage(product, colorId);
  const rest = product.images.filter((src) => src && src !== active);
  const unique = [active, ...rest].filter(Boolean);

  if (unique.length === 1) {
    return [
      { src: unique[0], focus: "center" },
      { src: unique[0], focus: "detail" },
    ];
  }

  return unique.map((src) => ({ src, focus: "center" as const }));
}

export function getStockLabel(product: Product, size: string) {
  const units = getSizeStock(product, size);
  if (!size) return "Select a size to check availability";
  if (units <= 0) return "Out of stock";
  if (units <= 3) return `Only ${units} left`;
  return `In stock · ${units} available`;
}
