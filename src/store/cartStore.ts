"use client";

import { useSyncExternalStore } from "react";
import { getCartItemKey } from "@/lib/cartPricing";
import {
  clearCartStorage,
  readCartItemsFromStorage,
  writeCartItemsToStorage,
} from "@/lib/cartStorage";
import type { CartItem, CartVariantKey } from "@/types";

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
      items: readCartItemsFromStorage(),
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
    const quantity = input.quantity ?? 1;
    if (!Number.isInteger(quantity) || quantity <= 0) return;

    const key = getCartItemKey(input);
    const existing = state.items.find((item) => getCartItemKey(item) === key);

    if (existing) {
      setState({
        items: state.items.map((item) =>
          getCartItemKey(item) === key
            ? { ...item, quantity: item.quantity + quantity }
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
          quantity,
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

    const key = getCartItemKey(input);
    setState({
      items: state.items.map((item) =>
        getCartItemKey(item) === key ? { ...item, quantity } : item,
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
