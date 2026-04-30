"use client";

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

export default function HomeListings({ sections }: { sections: Section[] }) {
  const { t } = useLanguage();

  const withPlaceholders = (items: ListingItem[]): ListingItem[] => {
    const trimmed = items.slice(0, 3);
    const missingCount = Math.max(0, 3 - trimmed.length);
    return [
      ...trimmed,
      ...Array.from({ length: missingCount }, (_, i) => ({
        id: -(i + 1),
        title: t.marketplace.comingSoon,
        listing_type: "sell",
        price: 0,
        currency: "$",
        images: [],
        is_featured: false,
      })),
    ];
  };

  return (
    <>
      {sections.map((section) => (
        <section key={section.type} className="py-10 first:pt-0">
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {withPlaceholders(section.listings).map((item, index) =>
              item.id > 0 ? (
                <FavoritableListingCard key={item.id} listing={item} type={section.type} index={index} />
              ) : (
                <div
                  key={`${section.type}-placeholder-${index}`}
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
        </section>
      ))}
    </>
  );
}
