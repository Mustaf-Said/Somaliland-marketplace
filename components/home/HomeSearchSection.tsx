"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { supabase } from "@/api/supabaseClient";
import ListingCard from "@/components/marketplace/ListingCard";
import { useLanguage } from "@/lib/LanguageContext";

type SearchResult = {
  id: number;
  title: string;
  category: "car" | "house" | "land" | "other";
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
};

export default function HomeSearchSection() {
  const { t } = useLanguage();

  const CATEGORY_TABS = [
    { key: "all", label: t.home.tabAll },
    { key: "car", label: t.marketplace.cars },
    { key: "house", label: t.marketplace.houses },
    { key: "land", label: t.marketplace.land },
    { key: "other", label: t.marketplace.other },
  ] as const;
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    setIsLoading(true);

    debounceRef.current = setTimeout(async () => {
      try {
        let q = supabase
          .from("announcements")
          .select("id, title, listing_type, category, details, city, price")
          .eq("status", "approved")
          .ilike("title", `%${query.trim()}%`)
          .order("created_at", { ascending: false })
          .limit(12);

        if (activeCategory !== "all") {
          q = q.eq("category", activeCategory);
        }

        const { data, error } = await q;
        if (error) throw error;

        const mapped: SearchResult[] = (data || []).map((row: any) => {
          const details =
            row.details && typeof row.details === "object" && !Array.isArray(row.details)
              ? (row.details as Record<string, any>)
              : {};

          const images = Array.isArray(details.images)
            ? details.images
            : details.image_url
            ? [details.image_url]
            : details.image
            ? [details.image]
            : [];

          return {
            id: row.id,
            title: row.title,
            category: row.category,
            listing_type: row.listing_type || details.listing_type || "sell",
            price: Number(details.price ?? row.price ?? 0) || 0,
            currency: details.currency || "$",
            city: details.city ?? row.city ?? null,
            images,
            brand: details.brand ?? details.car_name ?? null,
            year: Number(details.year ?? details.car_year) || null,
            condition: details.condition || null,
            rooms: Number(details.rooms) || null,
            area_sqm: Number(details.area_sqm) || null,
            property_type: details.property_type || null,
            land_type: details.land_type || null,
            is_featured: details.is_featured || false,
          };
        });

        setResults(mapped);
      } catch (err) {
        console.error("[HomeSearch] Search error:", err);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, activeCategory]);

  const isSearchActive = query.trim().length > 0;

  const handleClear = () => {
    setQuery("");
    setResults([]);
    inputRef.current?.focus();
  };

  return (
    <div className="mb-8">
      {/* Search card */}
      <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] shadow-sm p-4">
        {/* Input row */}
        <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-xl border border-[var(--border)] px-4 py-3 mb-3">
          <Search className="w-4 h-4 text-amber-500 shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          {isSearchActive && (
            <button
              onClick={handleClear}
              className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 flex-wrap">
          {CATEGORY_TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeCategory === tab.key
                  ? "bg-amber-500 text-white shadow-sm shadow-amber-500/30"
                  : "bg-[var(--bg-secondary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Hint when search is empty */}
      {!isSearchActive && (
        <p className="text-center text-xs text-[var(--text-secondary)] mt-2 select-none">
          {t.home.scrollHint}
        </p>
      )}

      {/* Search results */}
      {isSearchActive && (
        <div className="mt-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-14">
              <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-14 text-[var(--text-secondary)]">
              <Search className="w-10 h-10 mx-auto opacity-25 mb-3" />
              <p className="font-semibold text-[var(--text-primary)]">{t.home.noResults} &ldquo;{query}&rdquo;</p>
              <p className="text-sm mt-1">{t.home.noResultsHint}</p>
            </div>
          ) : (
            <>
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                <span className="font-semibold text-[var(--text-primary)]">{results.length}</span>{" "}
                {t.home.resultsFor} &ldquo;
                <span className="font-semibold text-[var(--text-primary)]">{query}</span>&rdquo;
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {results.map((item, index) => (
                  <ListingCard
                    key={item.id}
                    listing={item}
                    type={item.category}
                    index={index}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
