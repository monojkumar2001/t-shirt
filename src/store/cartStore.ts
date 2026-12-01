"use client";

import { useSyncExternalStore } from "react";
import { getProductById } from "@/data/products";
import { getCartItemKey, getCartQuantity } from "@/lib/cartPricing";
import {
  clearCartStorage,
  readCartItemsFromStorage,
  writeCartItemsToStorage,
} from "@/lib/cartStorage";
import { getSizeStock } from "@/lib/productVariants";
import type { CartItem, CartVariantKey } from "@/types";

/** Badge helper used by StoreChrome and cart UI */
export function getCartCount(items: CartItem[]) {
  return getCartQuantity(items);
}

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  hasHydrated: boolean;
};

type Listener = () => void;

const listeners = new Set<Listener>();

const SERVER_STATE: CartState = Object.freeze({
  items: [],
  isOpen: false,
  hasHydrated: false,
});

let state: CartState = {
  items: [],
  isOpen: false,
  hasHydrated: false,
};

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(partial: Partial<CartState>) {
  state = { ...state, ...partial };
  if (partial.items) {
    writeCartItemsToStorage(partial.items);
  }
  emit();
}

function clampQuantity(input: CartVariantKey, quantity: number) {
  const product = getProductById(input.productId);
  if (!product) return 0;
  const stock = getSizeStock(product, input.size);
  if (stock <= 0) return 0;
  return Math.min(quantity, stock);
}

function pruneUnknownProducts(items: CartItem[]): CartItem[] {
  return items
    .map((item) => {
      const nextQuantity = clampQuantity(item, item.quantity);
      if (nextQuantity <= 0) return null;
      return { ...item, quantity: nextQuantity };
    })
    .filter((item): item is CartItem => item !== null);
}

export const cartStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    return state;
  },
  getServerSnapshot() {
    return SERVER_STATE;
  },
  hydrate() {
    if (state.hasHydrated) return;
    setState({
      items: pruneUnknownProducts(readCartItemsFromStorage()),
      hasHydrated: true,
    });
  },
  open() {
    setState({ isOpen: true });
  },
  close() {
    setState({ isOpen: false });
  },
  toggle() {
    setState({ isOpen: !state.isOpen });
  },
  addItem(input: CartVariantKey & { quantity?: number }) {
    const requested = input.quantity ?? 1;
    if (!Number.isInteger(requested) || requested <= 0) return;

    const key = getCartItemKey(input);
    const existing = state.items.find((item) => getCartItemKey(item) === key);
    const nextQuantity = clampQuantity(
      input,
      (existing?.quantity ?? 0) + requested,
    );

    if (nextQuantity <= 0) return;

    if (existing) {
      setState({
        items: state.items.map((item) =>
          getCartItemKey(item) === key
            ? { ...item, quantity: nextQuantity }
            : item,
        ),
        isOpen: true,
      });
      return;
    }

    setState({
      items: [
        ...state.items,
        {
          productId: input.productId,
          colorId: input.colorId,
          size: input.size,
          quantity: nextQuantity,
        },
      ],
      isOpen: true,
    });
  },
  removeItem(input: CartVariantKey) {
    const key = getCartItemKey(input);
    setState({
      items: state.items.filter((item) => getCartItemKey(item) !== key),
    });
  },
  setQuantity(input: CartVariantKey, quantity: number) {
    if (!Number.isInteger(quantity) || quantity <= 0) {
      cartStore.removeItem(input);
      return;
    }

    const nextQuantity = clampQuantity(input, quantity);
    if (nextQuantity <= 0) {
      cartStore.removeItem(input);
      return;
    }

    const key = getCartItemKey(input);
    setState({
      items: state.items.map((item) =>
        getCartItemKey(item) === key
          ? { ...item, quantity: nextQuantity }
          : item,
      ),
    });
  },
  increment(input: CartVariantKey) {
    const current =
      state.items.find((item) => getCartItemKey(item) === getCartItemKey(input))
        ?.quantity ?? 0;
    cartStore.setQuantity(input, current + 1);
  },
  decrement(input: CartVariantKey) {
    const current =
      state.items.find((item) => getCartItemKey(item) === getCartItemKey(input))
        ?.quantity ?? 0;
    cartStore.setQuantity(input, current - 1);
  },
  clear() {
    clearCartStorage();
    setState({ items: [] });
  },
};

export function useCartStore() {
  return useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
}
