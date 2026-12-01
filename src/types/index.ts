export type ProductCategory = "all" | "clothing" | "caps" | "shoes" | "bags";

export type ProductColor = {
  id: string;
  name: string;
  hex: string;
  /** Optional variant image used by gallery + 3D when this color is active */
  image?: string;
};

export type ProductModel = {
  kind: "image-billboard";
  src: string;
  width: number;
  height: number;
};

export type Product = {
  id: string;
  /** Primary display title */
  title: string;
  /** Alias kept for existing UI/cart components */
  name: string;
  price: number;
  /** Optional strike-through compare-at / MSRP */
  compareAtPrice?: number;
  description: string;
  category: Exclude<ProductCategory, "all">;
  colors: ProductColor[];
  sizes: string[];
  /** Sizes listed here remain visible but cannot be selected */
  unavailableSizes?: string[];
  /** Units remaining per size (0 = sold out) */
  stock: Record<string, number>;
  images: string[];
  model: ProductModel;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
};

/** Unique product + color + size combination in the cart */
export type CartVariantKey = {
  productId: string;
  colorId: string;
  size: string;
};

export type CartItem = CartVariantKey & {
  quantity: number;
};

/** Resolved cart row used by UI and checkout summary */
export type CartLine = CartItem & {
  key: string;
  product: Product;
  color: ProductColor | undefined;
  image: string;
  unitPrice: number;
  lineSubtotal: number;
};

export type CartTotals = {
  quantity: number;
  subtotal: number;
  lineCount: number;
};

export type CheckoutCustomer = {
  name: string;
  email: string;
  phone: string;
  shippingAddress: string;
};

export type CheckoutFormErrors = Partial<
  Record<keyof CheckoutCustomer, string>
>;

export type OrderDraft = {
  customer: CheckoutCustomer;
  items: CartItem[];
  lines: CartLine[];
  totals: CartTotals;
  createdAt: string;
  currency: "USD";
  status: "draft";
};

export type CameraPreset = {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
};

export type ShowroomCategory = ProductCategory;
