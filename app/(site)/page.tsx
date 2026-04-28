import { getSupabaseServer } from "@/lib/supabaseServer";
import Link from "next/link";
import FavoritableListingCard from "@/components/marketplace/FavoritableListingCard";
import { ArrowRight } from "lucide-react";
import WeatherWidget from "@/components/home/WeatherWidget";
import HomeSearchSection from "@/components/home/HomeSearchSection";

export const dynamic = "force-dynamic";

type AnnouncementCategory = "car" | "house" | "land" | "other";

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

async function getApprovedListings(category: AnnouncementCategory, limit = 6): Promise<ListingItem[]> {
  const supabaseServer = getSupabaseServer();
  const { data, error } = await supabaseServer
    .from("announcements")
    .select("id, title, listing_type, details, city, price, created_at")
    .eq("status", "approved")
    .eq("category", category)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error(`[home] Failed to load ${category} listings`, {
      message: error.message,
      details: error.details,
      hint: error.hint,
      code: error.code,
    });
    return [];
  }

  return (data || []).map((row: any) => {
    const detailsRaw = row?.details;
    const details = (detailsRaw && typeof detailsRaw === "object" && !Array.isArray(detailsRaw))
      ? (detailsRaw as Record<string, any>)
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
      created_at: row.created_at ?? null,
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
    } as ListingItem;
  });
}

export default async function Home() {
  const [carListings, houseListings, landListings, otherListings] = await Promise.all([
    getApprovedListings("car"),
    getApprovedListings("house"),
    getApprovedListings("land"),
    getApprovedListings("other"),
  ]);

  const withPlaceholders = (items: ListingItem[]) => {
    const trimmed = items.slice(0, 3);
    const missingCount = Math.max(0, 3 - trimmed.length);

    return [
      ...trimmed,
      ...Array.from({ length: missingCount }, (_, index) => ({
        id: -(index + 1),
        title: "Coming Soon",
        listing_type: "sell",
        price: 0,
        currency: "$",
        images: [],
        is_featured: false,
      } as ListingItem)),
    ];
  };

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 py-6 lg:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
          <div>
            <HomeSearchSection />

            {[
              { title: "Cars", href: "/marketplace-cars", type: "car", listings: carListings },
              { title: "Houses", href: "/marketplace-houses", type: "house", listings: houseListings },
              { title: "Land", href: "/marketplace-land", type: "land", listings: landListings },
              { title: "Other", href: "/marketplace-other", type: "other", listings: otherListings },
            ].map((section) => (
              <section key={section.type} className="py-10 first:pt-0">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-1 h-8 rounded-full bg-orange-500" />
                    <h2 className="text-2xl font-black text-[var(--text-primary)]">{section.title} Listings</h2>
                  </div>
                  <Link
                    href={section.href}
                    className="flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:text-amber-500 transition-colors"
                  >
                    View All <ArrowRight className="w-4 h-4" />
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
                          Coming Soon
                        </div>
                        <div className="p-5">
                          <h3 className="font-bold text-[var(--text-primary)]">New listing coming soon</h3>
                          <p className="text-sm text-[var(--text-secondary)] mt-2">This section will show more approved announcements.</p>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </section>
            ))}
          </div>

          <aside className="lg:sticky lg:top-24">
            <WeatherWidget />
          </aside>
        </div>
      </div>
    </div>
  );
}
