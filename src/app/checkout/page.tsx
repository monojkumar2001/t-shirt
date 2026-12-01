import Link from "next/link";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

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
