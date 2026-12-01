"use client";

import { useEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { CategoryNavigation } from "@/components/navigation/CategoryNavigation";
import { useCart } from "@/hooks/useCart";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { motionDuration, motionEase } from "@/lib/motion";
import { useShowroomStore } from "@/store/showroomStore";

export function StoreChrome() {
  const { isReady, category } = useShowroomStore();
  const { totals, hasHydrated, open } = useCart();
  const cartCount = hasHydrated ? totals.quantity : 0;
  const isMobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const prevCount = useRef(cartCount);

  useEffect(() => {
    if (!isReady || !rootRef.current) return;
    gsap.fromTo(
      rootRef.current.querySelectorAll(
        ".store-chrome__header, .store-chrome__cart, .store-chrome__footer",
      ),
      { autoAlpha: 0, y: 16 },
      {
        autoAlpha: 1,
        y: 0,
        duration: motionDuration(0.55),
        stagger: 0.08,
        ease: motionEase("power3.out"),
      },
    );
  }, [isReady]);

  useEffect(() => {
    if (!badgeRef.current) return;
    if (cartCount > prevCount.current) {
      gsap.fromTo(
        badgeRef.current,
        { scale: 0.4 },
        {
          scale: 1,
          duration: motionDuration(0.35),
          ease: motionEase("back.out(2.4)"),
          overwrite: true,
        },
      );
    }
    prevCount.current = cartCount;
  }, [cartCount]);

  return (
    <div
      ref={rootRef}
      className={`store-chrome${isReady ? " is-ready" : ""}`}
      data-category={category}
    >
      <header className="store-chrome__header">
        <p className="store-chrome__title">Vitrine Virtual Store</p>
      </header>

      <button
        type="button"
        className="store-chrome__cart"
        aria-label={
          cartCount > 0 ? `Open cart, ${cartCount} items` : "Open cart"
        }
        onClick={open}
      >
        <ShoppingBag size={18} strokeWidth={1.6} />
        {cartCount > 0 && (
          <span className="store-chrome__badge" ref={badgeRef}>
            {cartCount}
          </span>
        )}
      </button>

      <div className="store-chrome__footer">
        <p className="store-chrome__hint">
          {isMobile
            ? "Swipe sections · Drag to look · Pinch to zoom"
            : "Drag to look · Scroll to zoom · Choose a section"}
        </p>
        <CategoryNavigation />
      </div>
    </div>
  );
}
