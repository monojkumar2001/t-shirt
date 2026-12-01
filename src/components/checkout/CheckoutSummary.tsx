"use client";

import Image from "next/image";
import type { CartLine, CartTotals } from "@/types";

type CheckoutSummaryProps = {
  lines: CartLine[];
  totals: CartTotals;
  formatMoney: (amount: number) => string;
};

export function CheckoutSummary({
  lines,
  totals,
  formatMoney,
}: CheckoutSummaryProps) {
  return (
    <aside className="checkout-summary" aria-label="Order summary">
      <header className="checkout-summary__header">
        <p className="checkout-panel__eyebrow">Order summary</p>
        <h2>
          {totals.quantity} {totals.quantity === 1 ? "item" : "items"}
        </h2>
      </header>

      <ul className="checkout-summary__list">
        {lines.map((line) => (
          <li key={line.key} className="checkout-summary__item">
            <div className="checkout-summary__media">
              <Image
                src={line.image}
                alt={line.product.title}
                width={72}
                height={72}
              />
            </div>
            <div className="checkout-summary__info">
              <div className="checkout-summary__top">
                <strong>{line.product.title}</strong>
                <span>{formatMoney(line.lineSubtotal)}</span>
              </div>
              <p>
                {line.color?.name ?? "Color"} · Size {line.size}
              </p>
              <p>
                {formatMoney(line.unitPrice)} × {line.quantity}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <footer className="checkout-summary__footer">
        <div>
          <span>Subtotal</span>
          <strong>{formatMoney(totals.subtotal)}</strong>
        </div>
        <p>Payment will be collected when checkout is connected to the API.</p>
      </footer>
    </aside>
  );
}
