"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { GallerySlide } from "@/lib/productVariants";

type ProductGalleryProps = {
  slides: GallerySlide[];
  alt: string;
  accentColor?: string;
  activeSrc?: string;
};

export function ProductGallery({
  slides,
  alt,
  accentColor = "#D2C4B2",
  activeSrc,
}: ProductGalleryProps) {
  const safeSlides = useMemo<GallerySlide[]>(
    () =>
      slides.length > 0
        ? slides
        : [{ src: "/products/placeholder.svg", focus: "center" }],
    [slides],
  );

  const [index, setIndex] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (activeSrc) {
      const match = safeSlides.findIndex((slide) => slide.src === activeSrc);
      setIndex(match >= 0 ? match : 0);
      return;
    }
    setIndex(0);
  }, [activeSrc, safeSlides]);

  const current = safeSlides[index % safeSlides.length];

  const goTo = (next: number) => {
    setFading(true);
    window.setTimeout(() => {
      setIndex(((next % safeSlides.length) + safeSlides.length) % safeSlides.length);
      setFading(false);
    }, 140);
  };

  return (
    <div className="product-gallery">
      <div
        className="product-gallery__frame"
        style={{
          background: `linear-gradient(160deg, ${accentColor}66, #f7f3ec)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={`${current.src}-${current.focus}-${index}`}
          src={current.src}
          alt={alt}
          className={`product-gallery__image${
            current.focus === "detail" ? " is-detail" : ""
          }${fading ? " is-fading" : ""}`}
        />

        {safeSlides.length > 1 && (
          <div className="product-gallery__arrows">
            <button
              type="button"
              aria-label="Previous image"
              onClick={() => goTo(index - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              aria-label="Next image"
              onClick={() => goTo(index + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {safeSlides.length > 1 && (
        <div
          className="product-gallery__thumbs"
          role="tablist"
          aria-label="Product images"
        >
          {safeSlides.map((slide, thumbIndex) => {
            const active = thumbIndex === index;
            return (
              <button
                key={`${slide.src}-${slide.focus}-${thumbIndex}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View image ${thumbIndex + 1}`}
                className={`product-gallery__thumb${active ? " is-active" : ""}`}
                onClick={() => goTo(thumbIndex)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={slide.src}
                  alt=""
                  className={slide.focus === "detail" ? "is-detail" : undefined}
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
