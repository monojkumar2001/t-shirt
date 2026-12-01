import type { CartItem } from "@/types";

export const CART_STORAGE_KEY = "vitrine-cart-v1";

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

export function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;

  const item = value as Record<string, unknown>;
  return (
    typeof item.productId === "string" &&
    item.productId.length > 0 &&
    typeof item.colorId === "string" &&
    item.colorId.length > 0 &&
    typeof item.size === "string" &&
    item.size.length > 0 &&
    isPositiveInteger(item.quantity)
  );
}

export function sanitizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  const merged = new Map<string, CartItem>();

  for (const entry of value) {
    if (!isValidCartItem(entry)) continue;

    const key = `${entry.productId}::${entry.colorId}::${entry.size}`;
    const existing = merged.get(key);
    if (existing) {
      merged.set(key, {
        ...existing,
        quantity: existing.quantity + entry.quantity,
      });
      continue;
    }

    merged.set(key, {
      productId: entry.productId,
      colorId: entry.colorId,
      size: entry.size,
      quantity: entry.quantity,
    });
  }

  return Array.from(merged.values());
}

export function readCartItemsFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCartItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function writeCartItemsToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota / private-mode write failures.
  }
}

export function clearCartStorage(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}
