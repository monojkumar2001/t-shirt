"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import gsap from "gsap";
import { ColorSelector } from "@/components/products/ColorSelector";
import { ProductGallery } from "@/components/products/ProductGallery";
import { QuantitySelector } from "@/components/products/QuantitySelector";
import { SizeSelector } from "@/components/products/SizeSelector";
import { getProductById } from "@/data/products";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { formatMoney } from "@/lib/cartPricing";
import { motionDuration, motionEase } from "@/lib/motion";
import {
  getGallerySlides,
  getSizeStock,
  getStockLabel,
  getUnavailableSizes,
  getVariantImage,
  isSizeAvailable,
} from "@/lib/productVariants";
import { cartStore } from "@/store/cartStore";
import { showroomStore, useShowroomStore } from "@/store/showroomStore";

export function ProductDetails() {
  const {
    selectedProductId,
    productColors,
    selectedSize,
    quantity,
    isPanelOpen,
  } = useShowroomStore();
  const isMobile = useIsMobile();
  const panelRef = useRef<HTMLElement>(null);
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const [dragY, setDragY] = useState(0);
  const [sizeError, setSizeError] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [trackedProductId, setTrackedProductId] = useState(selectedProductId);
  const dragStart = useRef<number | null>(null);
  const closingRef = useRef(false);

  if (selectedProductId !== trackedProductId) {
    setTrackedProductId(selectedProductId);
    setSizeError(false);
    setDragY(0);
    setAddedFlash(false);
  }

  const product = useMemo(
    () => (selectedProductId ? getProductById(selectedProductId) : undefined),
    [selectedProductId],
  );

  const colorId = product
    ? productColors[product.id] ?? product.colors[0]?.id ?? ""
    : "";
  const activeColor = product?.colors.find((color) => color.id === colorId);
  const unavailableSizes = useMemo(
    () => (product ? getUnavailableSizes(product) : []),
    [product],
  );
  const stockForSize = product ? getSizeStock(product, selectedSize) : 0;
  const sizeValid = Boolean(
    product && selectedSize && isSizeAvailable(product, selectedSize),
  );
  const slides = useMemo(
    () => (product ? getGallerySlides(product, colorId) : []),
    [product, colorId],
  );
  const activeImage = product ? getVariantImage(product, colorId) : undefined;
  const canAdd =
    sizeValid && Boolean(colorId) && stockForSize > 0 && quantity >= 1;
  const compareAt =
    product?.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice
      : undefined;

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || !product) return;

    if (isPanelOpen) {
      closingRef.current = false;
      gsap.killTweensOf(panel);
      gsap.fromTo(
        panel,
        {
          autoAlpha: 0,
          y: isMobile ? 72 : 0,
          x: isMobile ? 0 : 28,
        },
        {
          autoAlpha: 1,
          y: 0,
          x: 0,
          duration: motionDuration(0.45),
          ease: motionEase("power3.out"),
          overwrite: true,
        },
      );
      return;
    }

    if (closingRef.current) return;
    closingRef.current = true;

    gsap.to(panel, {
      autoAlpha: 0,
      y: isMobile ? 56 : 12,
      x: isMobile ? 0 : 20,
      duration: motionDuration(0.32),
      ease: motionEase("power2.in"),
      overwrite: true,
      onComplete: () => {
        showroomStore.clearSelection();
        closingRef.current = false;
      },
    });
  }, [isPanelOpen, product, isMobile]);

  useEffect(() => {
    if (!isPanelOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") showroomStore.closePanel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPanelOpen]);

  if (!product || !selectedProductId) return null;

  const close = () => showroomStore.closePanel();

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = event.clientY;
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!isMobile || dragStart.current === null) return;
    event.stopPropagation();
    const delta = Math.max(0, event.clientY - dragStart.current);
    setDragY(delta);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isMobile) return;
    event.stopPropagation();
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (dragY > 110) close();
    setDragY(0);
    dragStart.current = null;
  };

  const addToCart = () => {
    if (!sizeValid || !colorId) {
      setSizeError(true);
      return;
    }
    cartStore.addItem({
      productId: product.id,
      colorId,
      size: selectedSize,
      quantity,
    });
    setAddedFlash(true);
    if (addBtnRef.current) {
      gsap.fromTo(
        addBtnRef.current,
        { scale: 0.96 },
        {
          scale: 1,
          duration: motionDuration(0.4),
          ease: motionEase("back.out(1.8)"),
          overwrite: true,
        },
      );
    }
    window.setTimeout(() => setAddedFlash(false), 1200);
  };

  return (
    <aside
      ref={panelRef}
      className={`product-panel${isMobile ? " is-mobile-sheet" : ""}`}
      style={
        isMobile && dragY > 0
          ? { transform: `translateY(${dragY}px)` }
          : undefined
      }
      aria-label={`${product.title} details`}
      aria-modal="true"
      role="dialog"
      onPointerDown={(event) => event.stopPropagation()}
    >
      {isMobile && (
        <div
          className="product-panel__handle"
          aria-label="Drag down to close"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      )}

      <button
        type="button"
        className="product-panel__close"
        aria-label="Close product details"
        onClick={close}
      >
        <X size={16} />
      </button>

      <ProductGallery
        key={product.id}
        slides={slides}
        alt={product.title}
        accentColor={activeColor?.hex}
        activeSrc={activeImage}
      />

      <div className="product-panel__body">
        <div className="product-panel__heading">
          <h2>{product.title}</h2>
          <div className="product-panel__pricing">
            <p className="product-panel__price">{formatMoney(product.price)}</p>
            {compareAt ? (
              <p className="product-panel__compare">{formatMoney(compareAt)}</p>
            ) : null}
          </div>
        </div>

        <p className="product-panel__desc">{product.description}</p>

        <p
          className={`product-panel__stock${
            stockForSize <= 0 && selectedSize ? " is-out" : ""
          }${stockForSize > 0 && stockForSize <= 3 ? " is-low" : ""}`}
        >
          {getStockLabel(product, selectedSize)}
        </p>

        <ColorSelector
          colors={product.colors}
          value={colorId}
          onChange={(next) => showroomStore.setProductColor(product.id, next)}
        />

        <SizeSelector
          sizes={product.sizes}
          value={selectedSize}
          unavailableSizes={unavailableSizes}
          onChange={(next) => {
            setSizeError(false);
            showroomStore.setSelectedSize(next);
          }}
        />

        {sizeError ? (
          <p className="product-panel__error" role="alert">
            Please select an available size.
          </p>
        ) : null}

        <QuantitySelector
          value={quantity}
          max={Math.max(1, stockForSize || 1)}
          disabled={!sizeValid}
          onChange={(next) => showroomStore.setQuantity(next)}
        />

        <button
          ref={addBtnRef}
          type="button"
          className={`btn-primary${addedFlash ? " is-success" : ""}`}
          disabled={!canAdd && !addedFlash}
          onClick={addToCart}
        >
          {addedFlash ? (
            <>
              <Check size={16} strokeWidth={2.2} />
              Added
            </>
          ) : stockForSize <= 0 && selectedSize ? (
            "Out of Stock"
          ) : (
            "Add to Cart"
          )}
        </button>
      </div>
    </aside>
  );
}