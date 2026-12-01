import type { CartItem, CartVariantKey } from "@/types";

/**
 * Cart sync helpers for a future Laravel-backed cart API.
 * Local cart state remains the source of truth until endpoints exist.
 */

export function serializeCartForApi(items: CartItem[]) {
  return items.map((item) => ({
    product_id: item.productId,
    color_id: item.colorId,
    size: item.size,
    quantity: item.quantity,
  }));
}

export function toCartVariantKey(input: CartVariantKey): CartVariantKey {
  return {
    productId: input.productId,
    colorId: input.colorId,
    size: input.size,
  };
}

/**
 * Placeholder sync — no network call until a real API is available.
 */
export async function syncCartWithApi(items: CartItem[]): Promise<{
  synced: false;
  reason: string;
  payload: ReturnType<typeof serializeCartForApi>;
}> {
  return {
    synced: false,
    reason: "Cart API sync is not connected yet.",
    payload: serializeCartForApi(items),
  };
}
