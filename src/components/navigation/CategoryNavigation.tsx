"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { CATEGORY_ORDER } from "@/data/cameraPresets";
import { motionDuration, motionEase } from "@/lib/motion";
import { showroomStore, useShowroomStore } from "@/store/showroomStore";
import type { ShowroomCategory } from "@/types";

const LABELS: Record<ShowroomCategory, string> = {
  all: "ALL",
  clothing: "CLOTHING",
  caps: "CAPS",
  shoes: "SHOES",
  bags: "BAGS",
};

export function CategoryNavigation() {
  const { category } = useShowroomStore();
  const listRef = useRef<HTMLUListElement>(null);
  const prevCategory = useRef(category);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const active = list.querySelector<HTMLElement>(".category-nav__btn.is-active");
    if (!active) return;

    active.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });

    if (prevCategory.current !== category) {
      gsap.fromTo(
        active,
        { scale: 0.92 },
        {
          scale: 1,
          duration: motionDuration(0.35),
          ease: motionEase("back.out(1.6)"),
          overwrite: true,
        },
      );
      prevCategory.current = category;
    }
  }, [category]);

  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const index = CATEGORY_ORDER.indexOf(category);
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = CATEGORY_ORDER[Math.min(CATEGORY_ORDER.length - 1, index + 1)];
      showroomStore.setCategory(next);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = CATEGORY_ORDER[Math.max(0, index - 1)];
      showroomStore.setCategory(next);
    }
    if (event.key === "Home") {
      event.preventDefault();
      showroomStore.setCategory(CATEGORY_ORDER[0]);
    }
    if (event.key === "End") {
      event.preventDefault();
      showroomStore.setCategory(CATEGORY_ORDER[CATEGORY_ORDER.length - 1]);
    }
  };

  return (
    <nav className="category-nav" aria-label="Store sections">
      <ul
        ref={listRef}
        className="category-nav__list"
        role="tablist"
        onKeyDown={onKeyDown}
      >
        {CATEGORY_ORDER.map((id) => {
          const active = category === id;
          return (
            <li key={id} role="presentation">
              <button
                type="button"
                role="tab"
                className={`category-nav__btn${active ? " is-active" : ""}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => showroomStore.setCategory(id)}
              >
                <span className="category-nav__label">{LABELS[id]}</span>
                <span className="category-nav__indicator" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
