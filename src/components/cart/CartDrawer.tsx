"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ShoppingBag, X } from "lucide-react";
import gsap from "gsap";
import { CartItem } from "@/components/cart/CartItem";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { useCart } from "@/hooks/useCart";
import { motionDuration, motionEase } from "@/lib/motion";

export function CartDrawer() {
  const {
    lines,
    totals,
    isOpen,
    isEmpty,
    formatMoney,
    close,
  } = useCart();
  const isMobile = useIsMobile();
  const panelRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    if (!panel || !backdrop) return;

    const inner = panel.querySelector(".cart-drawer__inner");
    if (!inner) return;

    if (isOpen) {
      gsap.set(panel, { autoAlpha: 1 });
      gsap.fromTo(
        backdrop,
        { autoAlpha: 0 },
        {
          autoAlpha: 1,
          duration: motionDuration(0.28),
          ease: motionEase("power2.out"),
          overwrite: true,
        },
      );
      gsap.fromTo(
        inner,
        {
          y: isMobile ? "100%" : 0,
          x: isMobile ? 0 : 48,
          autoAlpha: isMobile ? 1 : 0.7,
        },
        {
          y: 0,
          x: 0,
          autoAlpha: 1,
          duration: motionDuration(0.42),
          ease: motionEase("power3.out"),
          overwrite: true,
        },
      );
      return;
    }

    gsap.to(backdrop, {
      autoAlpha: 0,
      duration: motionDuration(0.25),
      ease: motionEase("power2.in"),
      overwrite: true,
    });
    gsap.to(inner, {
      y: isMobile ? "100%" : 0,
      x: isMobile ? 0 : 40,
      duration: motionDuration(0.32),
      ease: motionEase("power2.in"),
      overwrite: true,
      onComplete: () => {
        gsap.set(panel, { autoAlpha: 0 });
      },
    });
  }, [isOpen, isMobile]);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, close]);

  return (
    <div
      className={`cart-shell${isOpen ? " is-open" : ""}${
        isMobile ? " is-mobile" : ""
      }`}
      aria-hidden={!isOpen}
    >
      <button
        ref={backdropRef}
        type="button"
        className="cart-backdrop"
        aria-label="Close cart backdrop"
        onClick={close}
      />
      <aside
        ref={panelRef}
        className={`cart-drawer${isMobile ? " is-sheet" : ""}`}
        aria-label="Shopping cart"
        aria-modal="true"
        role="dialog"
        {...(!isOpen ? { inert: true } : {})}
      >
        <div className="cart-drawer__inner">
          {isMobile && <div className="cart-drawer__handle" aria-hidden />}
          <header className="cart-drawer__header">
            <div>
              <p className="cart-drawer__eyebrow">Your selection</p>
              <h2>
                Cart
                {totals.quantity > 0 ? (
                  <span className="cart-drawer__count">
                    {" "}
                    ({totals.quantity})
                  </span>
                ) : null}
              </h2>
            </div>
            <button type="button" aria-label="Close cart" onClick={close}>
              <X size={16} />
            </button>
          </header>

          <div className="cart-drawer__body">
            {isEmpty ? (
              <div className="cart-drawer__empty">
                <ShoppingBag size={28} strokeWidth={1.5} />
                <p>
                  Your cart is empty. Explore the showroom and add a piece you
                  love.
                </p>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={close}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              lines.map((line) => <CartItem key={line.key} line={line} />)
            )}
          </div>

          <footer className="cart-drawer__footer">
            <div className="cart-drawer__subtotal">
              <span>Subtotal</span>
              <strong>{formatMoney(totals.subtotal)}</strong>
            </div>
            <p className="cart-drawer__note">
              Shipping and taxes calculated at checkout.
            </p>
            <div className="cart-drawer__actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={close}
              >
                Continue Shopping
              </button>
              {isEmpty ? (
                <button type="button" className="btn-primary" disabled>
                  Checkout
                </button>
              ) : (
                <Link
                  href="/checkout"
                  className="btn-primary"
                  onClick={close}
                >
                  Checkout
                </Link>
              )}
            </div>
          </footer>
        </div>
      </aside>
    </div>
  );
}
