"use client";

import { useEffect } from "react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { cartStore } from "@/store/cartStore";

type CartProviderProps = {
  children: React.ReactNode;
};

export function CartProvider({ children }: CartProviderProps) {
  useEffect(() => {
    cartStore.hydrate();
  }, []);

  return (
    <>
      {children}
      <CartDrawer />
    </>
  );
}
