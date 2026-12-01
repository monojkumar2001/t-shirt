"use client";

import { useSyncExternalStore } from "react";
import { getProductById } from "@/data/products";
import {
  getFirstAvailableSize,
  getSizeStock,
  getVariantImage,
} from "@/lib/productVariants";
import type { Product, ShowroomCategory } from "@/types";

type ShowroomState = {
  category: ShowroomCategory;
  selectedProductId: string | null;
  hoveredProductId: string | null;
  productColors: Record<string, string>;
  selectedSize: string;
  quantity: number;
  isPanelOpen: boolean;
  isReady: boolean;
  isMobile: boolean;
  loadProgress: number;
  loadError: string | null;
  webglSupported: boolean | null;
};

type Listener = () => void;

const listeners = new Set<Listener>();

let state: ShowroomState = {
  category: "all",
  selectedProductId: null,
  hoveredProductId: null,
  productColors: {},
  selectedSize: "",
  quantity: 1,
  isPanelOpen: false,
  isReady: false,
  isMobile: false,
  loadProgress: 0,
  loadError: null,
  webglSupported: null,
};

function emit() {
  listeners.forEach((listener) => listener());
}

function setState(partial: Partial<ShowroomState>) {
  state = { ...state, ...partial };
  emit();
}

export const showroomStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot() {
    return state;
  },
  getServerSnapshot() {
    return state;
  },
  setCategory(category: ShowroomCategory) {
    setState({
      category,
      selectedProductId: null,
      isPanelOpen: false,
      selectedSize: "",
      quantity: 1,
    });
  },
  selectProduct(productId: string | null) {
    if (!productId) {
      setState({ isPanelOpen: false });
      return;
    }

    const product = getProductById(productId);
    if (!product) return;

    const colorId =
      state.productColors[product.id] ?? product.colors[0]?.id ?? "";

    setState({
      selectedProductId: product.id,
      isPanelOpen: true,
      selectedSize: getFirstAvailableSize(product),
      quantity: 1,
      productColors: colorId
        ? { ...state.productColors, [product.id]: colorId }
        : state.productColors,
    });
  },
  /** Called after panel close animation finishes */
  clearSelection() {
    setState({
      selectedProductId: null,
      selectedSize: "",
      quantity: 1,
      isPanelOpen: false,
    });
  },
  closePanel() {
    setState({ isPanelOpen: false });
  },
  hoverProduct(productId: string | null) {
    setState({ hoveredProductId: productId });
  },
  setProductColor(productId: string, colorId: string) {
    setState({
      productColors: { ...state.productColors, [productId]: colorId },
    });
  },
  getProductColor(product: Product) {
    return state.productColors[product.id] ?? product.colors[0]?.id ?? "";
  },
  setSelectedSize(size: string) {
    const product = state.selectedProductId
      ? getProductById(state.selectedProductId)
      : undefined;
    const max = product ? getSizeStock(product, size) : Number.POSITIVE_INFINITY;
    setState({
      selectedSize: size,
      quantity: Math.min(Math.max(1, state.quantity), Math.max(1, max || 1)),
    });
  },
  setQuantity(quantity: number) {
    const product = state.selectedProductId
      ? getProductById(state.selectedProductId)
      : undefined;
    const max = product
      ? getSizeStock(product, state.selectedSize)
      : Number.POSITIVE_INFINITY;
    const next = Math.max(1, quantity);
    setState({
      quantity: Number.isFinite(max) ? Math.min(next, Math.max(1, max)) : next,
    });
  },
  setReady(isReady: boolean) {
    setState({ isReady });
  },
  setIsMobile(isMobile: boolean) {
    setState({ isMobile });
  },
  setLoadProgress(loadProgress: number) {
    setState({ loadProgress: Math.max(0, Math.min(100, loadProgress)) });
  },
  setLoadError(loadError: string | null) {
    setState({ loadError });
  },
  setWebglSupported(webglSupported: boolean) {
    setState({ webglSupported });
  },
};

export function useShowroomStore() {
  return useSyncExternalStore(
    showroomStore.subscribe,
    showroomStore.getSnapshot,
    showroomStore.getServerSnapshot,
  );
}

export function getActiveProductColor(product: Product, colorId?: string) {
  const id = colorId ?? showroomStore.getProductColor(product);
  return product.colors.find((color) => color.id === id) ?? product.colors[0];
}

/**
 * Prefer a natural photo when a variant image exists.
 * Otherwise softly tint secondary swatches on the billboard material.
 */
export function getProductMaterialTint(product: Product, colorId: string) {
  const color = getActiveProductColor(product, colorId);
  const variantImage = getVariantImage(product, colorId);
  if (variantImage !== product.model.src) return "#ffffff";

  const index = product.colors.findIndex((entry) => entry.id === colorId);
  if (index <= 0) return "#ffffff";
  return color?.hex ?? "#ffffff";
}

export function getProductDisplaySrc(product: Product, colorId: string) {
  return getVariantImage(product, colorId);
}
