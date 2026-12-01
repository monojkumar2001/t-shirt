"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { motionDuration, motionEase } from "@/lib/motion";
import type { ProductColor } from "@/types";

type ColorSelectorProps = {
  colors: ProductColor[];
  value: string;
  onChange: (colorId: string) => void;
};

export function ColorSelector({ colors, value, onChange }: ColorSelectorProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const active = row.querySelector<HTMLElement>(".color-swatch.is-active");
    if (!active) return;

    gsap.fromTo(
      active,
      { scale: 0.82 },
      {
        scale: 1.08,
        duration: motionDuration(0.28),
        ease: motionEase("back.out(2)"),
        overwrite: true,
      },
    );
  }, [value]);

  return (
    <div className="selector">
      <p className="selector__label" id="color-selector-label">
        Color
      </p>
      <div
        ref={rowRef}
        className="selector__row"
        role="listbox"
        aria-labelledby="color-selector-label"
      >
        {colors.map((color) => {
          const active = color.id === value;
          return (
            <button
              key={color.id}
              type="button"
              role="option"
              aria-selected={active}
              aria-label={color.name}
              title={color.name}
              className={`color-swatch${active ? " is-active" : ""}`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onChange(color.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
