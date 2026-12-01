"use client";

import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartItemActions } from "@/hooks/useCart";
import { formatMoney } from "@/lib/cartPricing";
import type { CartLine } from "@/types";

type CartItemProps = {
  line: CartLine;
};

export function CartItem({ line }: CartItemProps) {
  const actions = useCartItemActions(line);

  return (
    <article className="cart-item">
      <div className="cart-item__media">
        <Image
          src={line.image}
          alt={line.product.title}
          width={96}
          height={96}
          className="cart-item__image"
        />
        <span
          className="cart-item__swatch"
          style={{ backgroundColor: line.color?.hex ?? "#D2C4B2" }}
          title={line.color?.name ?? "Color"}
        />
      </div>

      <div className="cart-item__info">
        <div className="cart-item__top">
          <h3>{line.product.title}</h3>
          <button
            type="button"
            aria-label={`Remove ${line.product.title}`}
            onClick={actions.remove}
          >
            <Trash2 size={14} />
          </button>
        </div>

        <p className="cart-item__meta">
          {line.color?.name ?? "Color"} · Size {line.size}
        </p>

        <p className="cart-item__unit">
          {formatMoney(line.unitPrice)} each
        </p>

        <div className="cart-item__bottom">
          <div className="qty qty--compact">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={actions.decrement}
            >
              <Minus size={12} />
            </button>
            <span>{line.quantity}</span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={actions.increment}
            >
              <Plus size={12} />
            </button>
          </div>
          <strong aria-label="Line subtotal">
            {formatMoney(line.lineSubtotal)}
          </strong>
        </div>
      </div>
    </article>
  );
}
