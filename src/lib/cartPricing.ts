import { getProductById } from "@/data/products";
import { getProductColor, getVariantImage } from "@/lib/productVariants";
import type {
  CartItem,
  CartLine,
  CartTotals,
  CartVariantKey,
} from "@/types";

export function getCartItemKey(item: CartVariantKey): string {
  return `${item.productId}::${item.colorId}::${item.size}`;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function getUnitPrice(productId: string): number {
  return getProductById(productId)?.price ?? 0;
}

export function getLineSubtotal(item: CartItem): number {
  return getUnitPrice(item.productId) * item.quantity;
}

export function getCartQuantity(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + getLineSubtotal(item), 0);
}

export function getCartTotals(items: CartItem[]): CartTotals {
  return {
    quantity: getCartQuantity(items),
    subtotal: getCartSubtotal(items),
    lineCount: items.length,
  };
}

export function resolveCartLine(item: CartItem): CartLine | null {
  const product = getProductById(item.productId);
  if (!product) return null;

  const color = getProductColor(product, item.colorId);
  const unitPrice = product.price;
  const lineSubtotal = unitPrice * item.quantity;

  return {
    ...item,
    key: getCartItemKey(item),
    product,
    color,
    image: getVariantImage(product, item.colorId),
    unitPrice,
    lineSubtotal,
  };
}

export function resolveCartLines(items: CartItem[]): CartLine[] {
  return items
    .map(resolveCartLine)
    .filter((line): line is CartLine => line !== null);
}
