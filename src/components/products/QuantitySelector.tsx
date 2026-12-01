"use client";

import { Minus, Plus } from "lucide-react";

type QuantitySelectorProps = {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
};

export function QuantitySelector({
  value,
  min = 1,
  max,
  onChange,
  disabled = false,
}: QuantitySelectorProps) {
  const atMin = value <= min;
  const atMax = value >= max || max < min;

  return (
    <div className="selector">
      <p className="selector__label">Quantity</p>
      <div className={`qty${disabled ? " is-disabled" : ""}`}>
        <button
          type="button"
          aria-label="Decrease quantity"
          disabled={disabled || atMin}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          <Minus size={14} />
        </button>
        <span aria-live="polite">{value}</span>
        <button
          type="button"
          aria-label="Increase quantity"
          disabled={disabled || atMax}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  );
}
