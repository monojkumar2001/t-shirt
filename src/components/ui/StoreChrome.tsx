"use client";

import { useEffect, useRef } from "react";
import { ShoppingBag } from "lucide-react";
import gsap from "gsap";
import { CategoryNavigation } from "@/components/navigation/CategoryNavigation";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { motionDuration, motionEase } from "@/lib/motion";
import { cartStore, getCartCount, useCartStore } from "@/store/cartStore";
import { useShowroomStore } from "@/store/showroomStore";

export function StoreChrome() {
  const { isReady, category } = useShowroomStore();
  const { items } = useCartStore();
  const cartCount = getCartCount(items);
  const isMobile = useIsMobile();
  const rootRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const prevCount = useRef(cartCount);

  useEffect(() => {
    cartStore.hydrate();
  }, []);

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
    if (cartCount > prevCount