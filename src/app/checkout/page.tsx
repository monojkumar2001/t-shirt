import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Review your Vitrine cart and enter shipping details. Payment connects when the store API is available.",
};

export default function CheckoutPage() {
  return (
    <main className="checkout-shell">
      <header className="checkout-topbar">
        <Link href="/" className="checkout-topbar__brand">
          Vitrine
        </Link>
        <Link href="/" className="checkout-topbar__back">
          Continue shopping
        </Link>
      </header>
      <CheckoutForm />
    </main>
  );
}
