"use client";

import { useMemo } from "react";
import {
  formatMoney,
  getCartTotals,
  resolveCartLines,
} from "@/lib/cartPricing";
import { cartStore, useCartStore } from "@/store/cartStore";
import type { CartVariantKey } from "@/types";

export function useCart() {
  const { items, isOpen, hasHydrated } = useCartStore();

  const lines = useMemo(() => resolveCartLines(items), [items]);
  const totals = useMemo(() => getCartTotals(items), [items]);

  return {
    items,
    lines,
    totals,
    isOpen,
    hasHydrated,
    isEmpty: items.length === 0,
    formatMoney,
    open: cartStore.open,
    close: cartStore.close,
    toggle: cartStore.toggle,
    addItem: cartStore.addItem,
    removeItem: cartStore.removeItem,
    setQuantity: cartStore.setQuantity,
    increment: cartStore.increment,
    decrement: cartStore.decrement,
    clear: cartStore.clear,
    hydrate: cartStore.hydrate,
  };
}

export function useCartTotals() {
  const { items } = useCartStore();
  return useMemo(() => getCartTotals(items), [items]);
}

export function useCartItemActions(input: CartVariantKey) {
  return {
    remove: () => cartStore.removeItem(input),
    increment: () => cartStore.increment(input),
    decrement: () => cartStore.decrement(input),
    setQuantity: (quantity: number) => cartStore.setQuantity(input, quantity),
  };
}
