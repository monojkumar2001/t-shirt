"use client";

import dynamic from "next/dynamic";
import { ProductDetails } from "@/components/products/ProductDetails";
import { LoadingScreen } from "@/components/ui/LoadingScreen";
import { StoreChrome } from "@/components/ui/StoreChrome";

const Showroom = dynamic(
  () =>
    import("@/components/showroom/Showroom").then((mod) => mod.Showroom),
  { ssr: false },
);

export default function HomePage() {
  return (
    <main className="app-shell">
      <LoadingScreen />
      <Showroom />
      <StoreChrome />
      <ProductDetails />
    </main>
  );
}
