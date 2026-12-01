"use client";

import { ShoppingBag } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { cartStore } from "@/store/cartStore";

const FEATURED = PRODUCTS.filter((product) =>
  ["cloth-01", "cap-01", "shoe-01", "bag-01"].includes(product.id),
).slice(0, 4);

const FALLBACK_PRODUCTS =
  FEATURED.length > 0
    ? FEATURED
    : PRODUCTS.slice(0, 4);

export function WebGLFallback() {
  return (
    <section className="webgl-fallback" aria-labelledby="webgl-fallback-title">
      <div className="webgl-fallback__inner">
        <p className="webgl-fallback__eyebrow">Vitrine</p>
        <h1 id="webgl-fallback-title">3D showroom unavailable</h1>
        <p className="webgl-fallback__copy">
          This browser cannot run WebGL, so the immersive boutique cannot load.
          You can still browse featured pieces below.
        </p>

        <ul className="webgl-fallback__grid">
          {FALLBACK_PRODUCTS.map((product) => (
            <li key={product.id} className="webgl-fallback__card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product.images[0]}
                alt={product.title}
                width={320}
                height={320}
                loading="lazy"
              />
              <div>
                <h2>{product.title}</h2>
                <p>${product.price}</p>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => {
                    cartStore.addItem({
                      productId: product.id,
                      colorId: product.colors[0]?.id ?? "default",
                      size: product.sizes[0] ?? "M",
                      quantity: 1,
                    });
                  }}
                >
                  <ShoppingBag size={16} strokeWidth={1.7} />
                  Add to Cart
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
