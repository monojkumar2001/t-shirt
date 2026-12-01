import type {
  Product,
  ProductCategory,
  ProductColor,
  ProductModel,
} from "@/types";

const TEE = "/assets/image/t-shirt";
const CAP = "/assets/image/caps";
const SHOE = "/assets/image/shoes";
const BAG = "/assets/image/bags";

type RawProduct = Omit<Product, "title" | "model" | "name" | "stock"> & {
  name: string;
  title?: string;
  model?: Partial<ProductModel>;
  stock?: Record<string, number>;
  compareAtPrice?: number;
};

const MODEL_SIZE: Record<
  Exclude<ProductCategory, "all">,
  { width: number; height: number }
> = {
  clothing: { width: 0.52, height: 0.78 },
  caps: { width: 0.34, height: 0.34 },
  shoes: { width: 0.38, height: 0.28 },
  bags: { width: 0.4, height: 0.48 },
};

function hashSeed(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash + value.charCodeAt(i) * (i + 3)) % 97;
  }
  return hash;
}

function buildStock(
  sizes: string[],
  seed: string,
  unavailableSizes: string[] = [],
  explicit?: Record<string, number>,
): Record<string, number> {
  const hash = hashSeed(seed);
  const blocked = new Set(unavailableSizes);
  return Object.fromEntries(
    sizes.map((size, index) => {
      if (explicit?.[size] != null) return [size, explicit[size]];
      if (blocked.has(size)) return [size, 0];
      return [size, 3 + ((hash + index * 5) % 8)];
    }),
  );
}

function uniqueImages(images: Array<string | undefined>) {
  return [...new Set(images.filter((src): src is string => Boolean(src)))];
}

function normalizeProduct(raw: RawProduct): Product {
  const size = MODEL_SIZE[raw.category];
  const src = raw.model?.src ?? raw.images[0];
  const hash = hashSeed(raw.id);
  const compareAtPrice =
    raw.compareAtPrice ??
    (hash % 3 === 0 ? Math.round(raw.price * 1.18) : undefined);

  const colors = raw.colors.map((color, index) => ({
    ...color,
    image: color.image ?? (index === 0 ? raw.images[0] : undefined),
  }));

  return {
    ...raw,
    title: raw.title ?? raw.name,
    name: raw.name,
    compareAtPrice,
    stock: buildStock(raw.sizes, raw.id, raw.unavailableSizes, raw.stock),
    colors,
    images: uniqueImages([
      ...raw.images,
      ...colors.map((color) => color.image),
    ]),
    model: {
      kind: "image-billboard",
      src,
      width: raw.model?.width ?? size.width,
      height: raw.model?.height ?? size.height,
    },
  };
}

/** Map secondary colors to lead images from same-category products. */
function enrichVariantImages(products: Product[]): Product[] {
  const leadByCategoryColor = new Map<string, string>();

  for (const product of products) {
    const lead = product.colors[0];
    if (!lead) continue;
    const key = `${product.category}:${lead.id}`;
    if (!leadByCategoryColor.has(key)) {
      leadByCategoryColor.set(key, product.images[0] ?? product.model.src);
    }
  }

  return products.map((product) => {
    const colors: ProductColor[] = product.colors.map((color, index) => {
      if (color.image) return color;
      if (index === 0) {
        return { ...color, image: product.images[0] ?? product.model.src };
      }
      const mapped = leadByCategoryColor.get(`${product.category}:${color.id}`);
      return mapped ? { ...color, image: mapped } : color;
    });

    return {
      ...product,
      colors,
      images: uniqueImages([
        ...product.images,
        ...colors.map((color) => color.image),
      ]),
    };
  });
}

const RAW_PRODUCTS: RawProduct[] = [
  // Clothing — g1..g10, g12..g19
  {
    id: "cloth-01",
    name: "Heavyweight Hoodie",
    price: 120,
    description: "Premium heavyweight hoodie with a clean boutique drape.",
    category: "clothing",
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g1-front.webp`],
    position: [-3.05, 1.55, -2.05],
    scale: 1,
  },
  {
    id: "cloth-02",
    name: "Bone Hoodie",
    price: 118,
    description: "Soft bone fleece hoodie with relaxed shoulders.",
    category: "clothing",
    colors: [
      { id: "bone", name: "Bone", hex: "#E8DFD0" },
      { id: "cream", name: "Cream", hex: "#F2EDE4" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g2-front.webp`],
    position: [-2.7, 1.55, -2.05],
  },
  {
    id: "cloth-03",
    name: "Navy Puffer",
    price: 168,
    description: "Quilted navy puffer with a light insulated fill.",
    category: "clothing",
    colors: [
      { id: "navy", name: "Navy", hex: "#2C3A4F" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g3-front.webp`],
    position: [-2.35, 1.55, -2.05],
  },
  {
    id: "cloth-04",
    name: "Charcoal Fleece",
    price: 98,
    description: "Brushed charcoal fleece for everyday layering.",
    category: "clothing",
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
      { id: "grey", name: "Grey", hex: "#8A8680" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g4-front.webp`],
    position: [-2.0, 1.55, -2.05],
  },
  {
    id: "cloth-05",
    name: "White Tee",
    price: 48,
    description: "Crisp heavyweight white tee with a boutique fit.",
    category: "clothing",
    colors: [
      { id: "white", name: "White", hex: "#F5F2EC" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    unavailableSizes: ["XS"],
    images: [`${TEE}/g5-front.webp`],
    position: [-1.65, 1.55, -2.05],
  },
  {
    id: "cloth-06",
    name: "Navy Crew",
    price: 78,
    description: "Classic navy crewneck in soft midweight cotton.",
    category: "clothing",
    colors: [
      { id: "navy", name: "Navy", hex: "#2C3A4F" },
      { id: "ash", name: "Ash", hex: "#B8B2A8" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g6-front.webp`],
    position: [-1.3, 1.55, -2.05],
  },
  {
    id: "cloth-07",
    name: "Ash Zip Hoodie",
    price: 125,
    description: "Ash zip hoodie with clean hardware and soft handfeel.",
    category: "clothing",
    colors: [
      { id: "ash", name: "Ash", hex: "#B8B2A8" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g7-front.webp`],
    position: [-0.95, 1.55, -2.05],
  },
  {
    id: "cloth-08",
    name: "Black Overshirt",
    price: 110,
    description: "Structured black overshirt for layered looks.",
    category: "clothing",
    colors: [
      { id: "black", name: "Black", hex: "#1A1A1A" },
      { id: "olive", name: "Olive", hex: "#5B6348" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g8-front.webp`],
    position: [-0.6, 1.55, -2.05],
  },
  {
    id: "cloth-09",
    name: "Sherpa Jacket",
    price: 155,
    description: "Cream sherpa jacket with warm tonal pocket detail.",
    category: "clothing",
    colors: [
      { id: "cream", name: "Cream", hex: "#F2EDE4" },
      { id: "camel", name: "Camel", hex: "#C4A574" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g9-front.webp`],
    position: [-0.25, 1.55, -2.05],
  },
  {
    id: "cloth-10",
    name: "Cream Tee",
    price: 48,
    description: "Soft cream tee cut for an easy boutique silhouette.",
    category: "clothing",
    colors: [
      { id: "cream", name: "Cream", hex: "#F2EDE4" },
      { id: "white", name: "White", hex: "#F5F2EC" },
    ],
    sizes: ["XS", "S", "M", "L", "XL"],
    images: [`${TEE}/g10-front.webp`],
    position: [0.1, 1.55, -2.05],
  },
  {
    id: "cloth-11",
    name: "Cable Cardigan",
    price: 128,
    description: "Ivory cable cardigan with a soft knit texture.",
    category: "clothing",
    colors: [
      { id: "ivory", name: "Ivory", hex: "#EFE8DC" },
      { id: "camel", name: "Camel", hex: "#C4A574" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g12-front.webp`],
    position: [0.45, 1.55, -2.05],
  },
  {
    id: "cloth-12",
    name: "Puffer Vest",
    price: 98,
    description: "Matte black quilted vest for light layering.",
    category: "clothing",
    colors: [
      { id: "black", name: "Black", hex: "#1C1C1C" },
      { id: "olive", name: "Olive", hex: "#5B6348" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g13-front.webp`],
    position: [0.8, 1.55, -2.05],
  },
  {
    id: "cloth-13",
    name: "Sage Linen Shirt",
    price: 88,
    description: "Breathable sage linen shirt with an easy drape.",
    category: "clothing",
    colors: [
      { id: "sage", name: "Sage", hex: "#8A9A7A" },
      { id: "white", name: "White", hex: "#F5F2EC" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g14-front.webp`],
    position: [1.15, 1.55, -2.05],
  },
  {
    id: "cloth-14",
    name: "Burgundy Hoodie",
    price: 110,
    description: "Deep burgundy hoodie with brushed interior fleece.",
    category: "clothing",
    colors: [
      { id: "burgundy", name: "Burgundy", hex: "#6E2E3A" },
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
    ],
    sizes: ["S", "M", "L", "XL", "XXL"],
    unavailableSizes: ["XXL"],
    images: [`${TEE}/g15-front.webp`],
    position: [1.5, 1.55, -2.05],
  },
  {
    id: "cloth-15",
    name: "Denim Trucker",
    price: 145,
    description: "Classic trucker jacket washed for a lived-in look.",
    category: "clothing",
    colors: [
      { id: "indigo", name: "Indigo", hex: "#3D5570" },
      { id: "wash", name: "Light Wash", hex: "#7A93AD" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g16-front.webp`],
    position: [1.85, 1.55, -2.05],
  },
  {
    id: "cloth-16",
    name: "Breton Top",
    price: 72,
    description: "Breton stripe long-sleeve with a refined boutique fit.",
    category: "clothing",
    colors: [
      { id: "stripe", name: "Stripe", hex: "#F5F2EC" },
      { id: "navy", name: "Navy", hex: "#2C3A4F" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g17-front.webp`],
    position: [2.2, 1.55, -2.05],
  },
  {
    id: "cloth-17",
    name: "Olive Bomber",
    price: 168,
    description: "Satin olive bomber with brass hardware.",
    category: "clothing",
    colors: [
      { id: "olive", name: "Olive", hex: "#5C6340" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g18-front.webp`],
    position: [2.55, 1.55, -2.05],
  },
  {
    id: "cloth-18",
    name: "Camel Overcoat",
    price: 240,
    description: "Wool-blend camel overcoat with a soft brushed face.",
    category: "clothing",
    colors: [
      { id: "camel", name: "Camel", hex: "#C6A372" },
      { id: "espresso", name: "Espresso", hex: "#4A3428" },
    ],
    sizes: ["S", "M", "L", "XL"],
    images: [`${TEE}/g19-front.webp`],
    position: [2.9, 1.55, -2.05],
  },

  // Caps — cap-1..12
  {
    id: "cap-01",
    name: "Navy Cap",
    price: 42,
    description: "Structured navy cotton cap with tonal embroidery.",
    category: "caps",
    colors: [
      { id: "navy", name: "Navy", hex: "#1F2A44" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-1.webp`],
    position: [-3.35, 2.05, 1.0],
  },
  {
    id: "cap-02",
    name: "Red Cap",
    price: 42,
    description: "Washed red cap with a soft structured crown.",
    category: "caps",
    colors: [
      { id: "red", name: "Red", hex: "#8E2F2F" },
      { id: "burgundy", name: "Burgundy", hex: "#6E2E3A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-2.webp`],
    position: [-3.35, 2.05, 0.45],
  },
  {
    id: "cap-03",
    name: "Bone Cap",
    price: 42,
    description: "Soft twill bone cap with brass buckle.",
    category: "caps",
    colors: [
      { id: "bone", name: "Bone", hex: "#E8DFD0" },
      { id: "olive", name: "Olive", hex: "#6B7054" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-3.webp`],
    position: [-3.35, 2.05, -0.1],
  },
  {
    id: "cap-04",
    name: "Forest Cap",
    price: 44,
    description: "Forest green washed cotton cap.",
    category: "caps",
    colors: [
      { id: "forest", name: "Forest", hex: "#3F4F3A" },
      { id: "olive", name: "Olive", hex: "#6B7054" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-4.webp`],
    position: [-3.35, 2.05, -0.65],
  },
  {
    id: "cap-05",
    name: "Black Bucket Hat",
    price: 48,
    description: "Unstructured black bucket hat with soft brim.",
    category: "caps",
    colors: [
      { id: "black", name: "Black", hex: "#1A1A1A" },
      { id: "khaki", name: "Khaki", hex: "#B6A688" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-5.webp`],
    position: [-3.35, 1.5, 1.0],
  },
  {
    id: "cap-06",
    name: "Corduroy Cap",
    price: 46,
    description: "Needlecord cap with a vintage boutique finish.",
    category: "caps",
    colors: [
      { id: "rust", name: "Rust", hex: "#8E4E32" },
      { id: "olive", name: "Olive", hex: "#6B7054" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-6.webp`],
    position: [-3.35, 1.5, 0.45],
  },
  {
    id: "cap-07",
    name: "Rib Beanie",
    price: 36,
    description: "Fine rib merino beanie with rolled cuff.",
    category: "caps",
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
      { id: "cream", name: "Cream", hex: "#F2EDE4" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-7.webp`],
    position: [-3.35, 1.5, -0.1],
  },
  {
    id: "cap-08",
    name: "Washed Denim Cap",
    price: 45,
    description: "Light washed denim cap with soft structure.",
    category: "caps",
    colors: [
      { id: "denim", name: "Denim", hex: "#7A93AD" },
      { id: "indigo", name: "Indigo", hex: "#3D5570" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-8.webp`],
    position: [-3.35, 1.5, -0.65],
  },
  {
    id: "cap-09",
    name: "Charcoal Cap",
    price: 42,
    description: "Charcoal structured cap for everyday wear.",
    category: "caps",
    colors: [
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-9.webp`],
    position: [-3.35, 0.95, 1.0],
  },
  {
    id: "cap-10",
    name: "Olive Cap",
    price: 42,
    description: "Olive washed cotton cap with brass detail.",
    category: "caps",
    colors: [
      { id: "olive", name: "Olive", hex: "#6B7054" },
      { id: "forest", name: "Forest", hex: "#3F4F3A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-10.webp`],
    position: [-3.35, 0.95, 0.45],
  },
  {
    id: "cap-11",
    name: "Khaki Bucket Hat",
    price: 48,
    description: "Khaki bucket hat with soft unstructured brim.",
    category: "caps",
    colors: [
      { id: "khaki", name: "Khaki", hex: "#B6A688" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-11.webp`],
    position: [-3.35, 0.95, -0.1],
  },
  {
    id: "cap-12",
    name: "Burgundy Wool Cap",
    price: 52,
    description: "Burgundy wool cap with a refined winter handfeel.",
    category: "caps",
    colors: [
      { id: "burgundy", name: "Burgundy", hex: "#6E2E3A" },
      { id: "charcoal", name: "Charcoal", hex: "#3A3A3A" },
    ],
    sizes: ["One Size"],
    images: [`${CAP}/cap-12.webp`],
    position: [-3.35, 0.95, -0.65],
  },

  // Shoes — shoe-1..13
  {
    id: "shoe-01",
    name: "Court Sneaker",
    price: 120,
    description: "Clean leather court sneaker with gum sole.",
    category: "shoes",
    colors: [
      { id: "white", name: "White", hex: "#F5F2EC" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    unavailableSizes: ["45"],
    images: [`${SHOE}/shoe-1.webp`],
    position: [3.45, 1.95, 1.35],
  },
  {
    id: "shoe-02",
    name: "Pulse Runner",
    price: 130,
    description: "Bright performance runner with cushioned midsole.",
    category: "shoes",
    colors: [
      { id: "orange", name: "Orange", hex: "#D96A3A" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-2.webp`],
    position: [3.45, 1.95, 0.8],
  },
  {
    id: "shoe-03",
    name: "Court High",
    price: 135,
    description: "High-top court silhouette with contrast overlays.",
    category: "shoes",
    colors: [
      { id: "green", name: "Green", hex: "#5B8A5A" },
      { id: "white", name: "White", hex: "#F5F2EC" },
    ],
    sizes: ["40", "41", "42", "43", "44"],
    images: [`${SHOE}/shoe-3.webp`],
    position: [3.45, 1.95, 0.25],
  },
  {
    id: "shoe-04",
    name: "Knit Slip-On",
    price: 95,
    description: "Sock-knit slip-on with cushioned midsole.",
    category: "shoes",
    colors: [
      { id: "lilac", name: "Lilac", hex: "#8B7AA8" },
      { id: "grey", name: "Grey", hex: "#8A8680" },
    ],
    sizes: ["40", "41", "42", "43", "44"],
    unavailableSizes: ["40"],
    images: [`${SHOE}/shoe-4.webp`],
    position: [3.45, 1.95, -0.3],
  },
  {
    id: "shoe-05",
    name: "Retro Runner",
    price: 110,
    description: "Retro running silhouette with suede overlays.",
    category: "shoes",
    colors: [
      { id: "rose", name: "Rose", hex: "#C97B7B" },
      { id: "navy", name: "Navy", hex: "#2C3A4F" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-5.webp`],
    position: [3.45, 1.95, -0.85],
  },
  {
    id: "shoe-06",
    name: "Suede High",
    price: 140,
    description: "Tall suede high-top with soft tonal stitching.",
    category: "shoes",
    colors: [
      { id: "grey", name: "Grey", hex: "#8A8680" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["40", "41", "42", "43", "44"],
    images: [`${SHOE}/shoe-6.webp`],
    position: [3.45, 1.3, 1.35],
  },
  {
    id: "shoe-07",
    name: "Split Court",
    price: 125,
    description: "Split-panel court sneaker with bold contrast.",
    category: "shoes",
    colors: [
      { id: "split", name: "Split", hex: "#C97B7B" },
      { id: "white", name: "White", hex: "#F5F2EC" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-7.webp`],
    position: [3.45, 1.3, 0.8],
  },
  {
    id: "shoe-08",
    name: "Night Runner",
    price: 128,
    description: "All-black night runner with subtle reflective detail.",
    category: "shoes",
    colors: [
      { id: "black", name: "Black", hex: "#1A1A1A" },
      { id: "graphite", name: "Graphite", hex: "#4A4A48" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-8.webp`],
    position: [3.45, 1.3, 0.25],
  },
  {
    id: "shoe-09",
    name: "Trail Low",
    price: 135,
    description: "Low trail shoe with rugged outsole grip.",
    category: "shoes",
    colors: [
      { id: "graphite", name: "Graphite", hex: "#4A4A48" },
      { id: "olive", name: "Olive", hex: "#6B7054" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-9.webp`],
    position: [3.45, 1.3, -0.3],
  },
  {
    id: "shoe-10",
    name: "Bone Court",
    price: 118,
    description: "Minimal bone leather court with tonal stitching.",
    category: "shoes",
    colors: [
      { id: "bone", name: "Bone", hex: "#E8DFD0" },
      { id: "tan", name: "Tan", hex: "#C4A574" },
    ],
    sizes: ["40", "41", "42", "43", "44"],
    images: [`${SHOE}/shoe-10.webp`],
    position: [3.45, 1.3, -0.85],
  },
  {
    id: "shoe-11",
    name: "Gradient Knit",
    price: 115,
    description: "Gradient knit slip-on with a soft sock fit.",
    category: "shoes",
    colors: [
      { id: "gradient", name: "Gradient", hex: "#8B7AA8" },
      { id: "grey", name: "Grey", hex: "#8A8680" },
    ],
    sizes: ["40", "41", "42", "43", "44"],
    images: [`${SHOE}/shoe-11.webp`],
    position: [3.45, 0.65, 1.05],
  },
  {
    id: "shoe-12",
    name: "Penny Loafer",
    price: 160,
    description: "Classic leather penny loafer with polished finish.",
    category: "shoes",
    colors: [
      { id: "brown", name: "Brown", hex: "#6B4528" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-12.webp`],
    position: [3.45, 0.65, 0.35],
  },
  {
    id: "shoe-13",
    name: "Suede Court",
    price: 125,
    description: "Soft suede court sneaker in forest tones.",
    category: "shoes",
    colors: [
      { id: "forest", name: "Forest", hex: "#4F5E44" },
      { id: "sand", name: "Sand", hex: "#C9B8A0" },
    ],
    sizes: ["40", "41", "42", "43", "44", "45"],
    images: [`${SHOE}/shoe-13.webp`],
    position: [3.45, 0.65, -0.35],
  },

  // Bags — bag-4..9
  {
    id: "bag-01",
    name: "Day Pack",
    price: 150,
    description: "Compact day pack with brass zippers and soft nylon.",
    category: "bags",
    colors: [
      { id: "black", name: "Black", hex: "#1A1A1A" },
      { id: "olive", name: "Olive", hex: "#5B6348" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-4.webp`],
    position: [3.4, 1.75, -1.45],
  },
  {
    id: "bag-02",
    name: "Canvas Tote",
    price: 78,
    description: "Heavy canvas tote with leather handles.",
    category: "bags",
    colors: [
      { id: "natural", name: "Natural", hex: "#D8C9B0" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-5.webp`],
    position: [3.4, 1.75, -2.05],
  },
  {
    id: "bag-03",
    name: "Forest Sling",
    price: 88,
    description: "Compact forest sling with adjustable strap.",
    category: "bags",
    colors: [
      { id: "forest", name: "Forest", hex: "#3F4F3A" },
      { id: "black", name: "Black", hex: "#1A1A1A" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-6.webp`],
    position: [3.4, 1.75, -2.55],
  },
  {
    id: "bag-04",
    name: "Weekend Duffel",
    price: 190,
    description: "Structured weekend duffel with brushed hardware.",
    category: "bags",
    colors: [
      { id: "espresso", name: "Espresso", hex: "#4A3428" },
      { id: "navy", name: "Navy", hex: "#1F2A44" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-7.webp`],
    position: [3.4, 1.0, -1.45],
  },
  {
    id: "bag-05",
    name: "Crescent Bag",
    price: 96,
    description: "Soft crescent crossbody with adjustable strap.",
    category: "bags",
    colors: [
      { id: "cream", name: "Cream", hex: "#EFE8DC" },
      { id: "burgundy", name: "Burgundy", hex: "#6E2E3A" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-8.webp`],
    position: [3.4, 1.0, -2.05],
  },
  {
    id: "bag-06",
    name: "Market Tote",
    price: 82,
    description: "Roomy market tote for everyday carry.",
    category: "bags",
    colors: [
      { id: "natural", name: "Natural", hex: "#D8C9B0" },
      { id: "olive", name: "Olive", hex: "#5B6348" },
    ],
    sizes: ["One Size"],
    images: [`${BAG}/bag-9.webp`],
    position: [3.4, 1.0, -2.55],
  },
];

export const PRODUCTS: Product[] = enrichVariantImages(
  RAW_PRODUCTS.map(normalizeProduct),
);

export function getProductsByCategory(category: Product["category"] | "all") {
  if (category === "all") return PRODUCTS;
  return PRODUCTS.filter((product) => product.category === category);
}

export function getProductById(id: string) {
  return PRODUCTS.find((product) => product.id === id);
}

export function getProductTitle(product: Product) {
  return product.title || product.name;
}
