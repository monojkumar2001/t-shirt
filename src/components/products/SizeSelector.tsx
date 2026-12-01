"use client";

type SizeSelectorProps = {
  sizes: string[];
  value: string;
  onChange: (size: string) => void;
  unavailableSizes?: string[];
  required?: boolean;
};

export function SizeSelector({
  sizes,
  value,
  onChange,
  unavailableSizes = [],
  required = true,
}: SizeSelectorProps) {
  const unavailable = new Set(unavailableSizes);

  return (
    <div className="selector">
      <p className="selector__label">
        Size
        {required && !value && (
          <span className="selector__hint"> — select a size</span>
        )}
      </p>
      <div
        className="selector__row selector__row--wrap"
        role="listbox"
        aria-label="Available sizes"
      >
        {sizes.map((size) => {
          const disabled = unavailable.has(size);
          const active = size === value && !disabled;
          return (
            <button
              key={size}
              type="button"
              role="option"
              aria-selected={active}
              aria-disabled={disabled}
              disabled={disabled}
              className={`size-chip${active ? " is-active" : ""}${
                disabled ? " is-disabled" : ""
              }`}
              onClick={() => {
                if (!disabled) onChange(size);
              }}
            >
              {size}
            </button>
          );
        })}
      </div>
    </div>
  );
}
