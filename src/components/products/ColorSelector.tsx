"use client";

import type { ProductColor } from "@/types";

type ColorSelectorProps = {
  colors: ProductColor[];
  value: string;
  onChange: (colorId: string) => void;
};

export function ColorSelector({ colors, value, onChange }: ColorSelectorProps) {
  const active = colors.find((color) => color.id === value) ?? colors[0];

  return (
    <div className="selector">
      <p className="selector__label">
        Color
        {active && <span className="selector__hint"> — {active.name}</span>}
      </p>
      <div
        className="selector__row"
        role="listbox"
        aria-label="Available colors"
      >
        {colors.map((color) => {
          const selected = color.id === value;
          return (
            <button
              key={color.id}
              type="button"
              role="option"
              aria-selected={selected}
              title={color.name}
              className={`color-swatch${selected ? " is-active" : ""}`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onChange(color.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
