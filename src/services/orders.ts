import { getCartTotals, resolveCartLines } from "@/lib/cartPricing";
import {
  normalizeCheckoutCustomer,
  validateCheckoutCustomer,
} from "@/lib/checkoutValidation";
import type {
  CartItem,
  CheckoutCustomer,
  OrderDraft,
} from "@/types";

/**
 * Builds a frontend order draft for future Laravel API submission.
 * Does not call a network endpoint and does not process payment.
 */
export function buildOrderDraft(
  customer: CheckoutCustomer,
  items: CartItem[],
): OrderDraft {
  const normalized = normalizeCheckoutCustomer(customer);
  const errors = validateCheckoutCustomer(normalized);

  if (Object.keys(errors).length > 0) {
    throw new Error("Checkout form is incomplete.");
  }

  if (items.length === 0) {
    throw new Error("Cart is empty.");
  }

  const lines = resolveCartLines(items);
  if (lines.length === 0) {
    throw new Error("Cart contains no valid products.");
  }

  return {
    customer: normalized,
    items: lines.map(({ productId, colorId, size, quantity }) => ({
      productId,
      colorId,
      size,
      quantity,
    })),
    lines,
    totals: getCartTotals(items),
    createdAt: new Date().toISOString(),
    currency: "USD",
    status: "draft",
  };
}

/**
 * Placeholder for future Laravel order creation.
 * Intentionally does not invent endpoints or fake payment success.
 */
export async function submitOrderDraft(
  draft: OrderDraft,
): Promise<{ accepted: false; reason: string; draft: OrderDraft }> {
  // Future integration example:
  // await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/orders`, { ... })
  return {
    accepted: false,
    reason:
      "Order capture is ready on the frontend. Payment and Laravel order APIs are not connected yet.",
    draft,
  };
}
