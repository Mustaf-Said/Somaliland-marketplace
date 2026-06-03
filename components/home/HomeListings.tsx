"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import FavoritableListingCard from "@/components/marketplace/FavoritableListingCard";
import { useLanguage } from "@/lib/LanguageContext";

type ListingItem = {
  id: number;
  title: string;
  listing_type: string;
  price: number;
  currency?: string | null;
  city?: string | null;
  images?: string[];
  brand?: string | null;
  year?: number | null;
  condition?: string | null;
  rooms?: number | null;
  area_sqm?: number | null;
  property_type?: string | null;
  land_type?: string | null;
  is_featured?: boolean;
  created_at?: string | null;
};

type Section = {
  titleKey: "cars" | "houses" | "land" | "other";
  href: string;
  type: string;
  listings: ListingItem[];
};

const GAP = 24; // matches Tailwind gap-6 (1.5rem = 24px)

// Mirror Tailwind's responsive breakpoints for grid-cols-1 / md:2 / lg:3
function getCols(containerWidth: number) {
  if (containerWidth >= 1024) return 3;
  if (containerWidth >= 768) return 2;
  return 1;
}

function SectionCarousel({ section, t }: { section: Section; t: any }) {
  const real = section.listings;
  const shouldAnimate = real.length >= 3;

  // Pool to cycle through.
  const pool: ListingItem[] = shouldAnimate
    ? real
    : [
        ...real,
        ...Array.from({ length: 3 - real.length }, (_, i) => ({
          id: -(i + 1),
          title: t.marketplace.comingSoon,
          listing_type: "sell",
          price: 0,
          currency: "$",
          images: [] as string[],
          is_featured: false,
        })),
      ];

  const [currentIndex, setCurrentIndex] = useState(0);
  // offset starts at 0; set to -slideAmount once cardWidth is measured (see effect below)
  const [offset, setOffset] = useState(0);
  const [transitionOn, setTransitionOn] = useState(false);
  const [cardWidth, setCardWidth] = useState(0);
  const [cols, setCols] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);
  const animating = useRef(false);

  // Measure container width → derive cols + card width + initial offset.
  // On mobile (cols=1) the flex gap is 0 so cards slide edge-to-edge.
  useEffect(() => {
    const measure = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.offsetWidth;
      const c = getCols(w);
      const flexGap = c > 1 ? GAP : 0;
      const cw = (w - (c - 1) * flexGap) / c;
      const slideAmount = cw + flexGap;
      // Apply instantly (no transition) so the carousel starts in the correct position.
      setTransitionOn(false);
      setCols(c);
      setCardWidth(cw);
      setOffset(-slideAmount);
      // Re-enable transition after the DOM has committed the position.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => setTransitionOn(true))
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  // Auto-advance carousel every 3 s — slides cards to the RIGHT.
  //
  // Layout of the 4 slots at rest (offset = -slideAmount):
  //   slot-0  →  off-screen LEFT  (incoming card, hidden)
  //   slot-1  →  visible position 0
  //   slot-2  →  visible position 1
  //   slot-3  →  visible position 2
  //
  // On each tick:
  //   1. Animate offset from -slideAmount → 0:
  //      slot-0 slides IN from the left, slot-3 slides OUT to the right.
  //   2. Snap offset back to -slideAmount (no transition) + decrement currentIndex:
  //      The new slot-0 (next incoming card) is positioned off-screen left again.
  useEffect(() => {
    if (!shouldAnimate || cardWidth === 0) return;
    const flexGap = cols > 1 ? GAP : 0;
    const slideAmount = cardWidth + flexGap;

    const tick = () => {
      if (animating.current) return;
      animating.current = true;

      // Step 1: slide track right so the hidden card enters from the left.
      setTransitionOn(true);
      setOffset(0);

      // Step 2: after transition, snap back and update index.
      setTimeout(() => {
        setTransitionOn(false);
        setOffset(-slideAmount);
        setCurrentIndex((prev) => (prev - 1 + pool.length) % pool.length);

        // Step 3: re-enable transition after the snap is committed.
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            setTransitionOn(true);
            animating.current = false;
          })
        );
      }, 500);
    };

    const id = setInterval(tick, 3000);
    return () => clearInterval(id);
  }, [shouldAnimate, cardWidth, cols, pool.length]);

  const renderCard = (item: ListingItem, index: number) => {
    if (item.id > 0) {
      return <FavoritableListingCard listing={item} type={section.type} index={index} />;
    }
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
        <div className="aspect-[16/10] bg-slate-200 flex items-center justify-center text-5xl font-black text-slate-400">
          {t.marketplace.comingSoon}
        </div>
        <div className="p-5">
          <h3 className="font-bold text-[var(--text-primary)]">{t.marketplace.comingSoon}</h3>
          <p className="text-sm text-[var(--text-secondary)] mt-2">{t.marketplace.comingSoonDesc}</p>
        </div>
      </div>
    );
  };

  return (
    <section className="py-10 first:pt-0">
      {/* Section header — unchanged */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-8 rounded-full bg-orange-500" />
          <h4 className="text-2xl font-black text-orange-400 text-[var(--text-primary)]">
            {t.marketplace.listingsSuffix} {t.marketplace[section.titleKey]}
          </h4>
        </div>
        <Link
          href={section.href}
          className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-500 transition-colors"
        >
          {t.marketplace.viewAll} <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div ref={containerRef}>
        {shouldAnimate && cardWidth > 0 ? (
          // ── Carousel mode ──────────────────────────────────────────────
          <div className="overflow-hidden">
            <div
              style={{
                display: "flex",
                gap: `${cols > 1 ? GAP : 0}px`,
                transform: `translateX(${offset}px)`,
                transition: transitionOn ? "transform 0.5s ease-in-out" : "none",
              }}
            >
              {/*
               * cols+1 slots: 1 hidden off-screen left + cols visible.
               *   mobile  (cols=1): 2 slots — 1 hidden + 1 visible
               *   tablet  (cols=2): 3 slots — 1 hidden + 2 visible
               *   desktop (cols=3): 4 slots — 1 hidden + 3 visible
               *
               * pos 0      → off-screen left (incoming card)
               * pos 1..N   → visible cards left-to-right
               *
               * Position-based keys keep DOM nodes stable across index changes.
               */}
              {Array.from({ length: cols + 1 }, (_, pos) => {
                const item = pool[(currentIndex + pos - 1 + pool.length) % pool.length];
                return (
                  <div
                    key={`${section.type}-slot-${pos}`}
                    style={{ flex: `0 0 ${cardWidth}px`, minWidth: 0 }}
                  >
                    {renderCard(item, pos)}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          // ── Static grid (< 3 real listings or pre-measurement) ─────────
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pool.slice(0, 3).map((item, index) =>
              item.id > 0 ? (
                <FavoritableListingCard
                  key={item.id}
                  listing={item}
                  type={section.type}
                  index={index}
                />
              ) : (
                <div
                  key={`placeholder-${index}`}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden"
                >
                  <div className="aspect-[16/10] bg-slate-200 flex items-center justify-center text-5xl font-black text-slate-400">
                    {t.marketplace.comingSoon}
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-[var(--text-primary)]">{t.marketplace.comingSoon}</h3>
                    <p className="text-sm text-[var(--text-secondary)] mt-2">{t.marketplace.comingSoonDesc}</p>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomeListings({ sections }: { sections: Section[] }) {
  const { t } = useLanguage();

  return (
    <>
      {sections.map((section) => (
        <SectionCarousel key={section.type} section={section} t={t} />
      ))}
    </>
  );
}
