import type { Metadata } from "next";
import { getSupabaseServer } from "@/lib/supabaseServer";
import WeatherWidget from "@/components/home/WeatherWidget";
import HomeSearchSection from "@/components/home/HomeSearchSection";
import HomeSections from "@/components/home/HomeSections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sahal Marketplace — Somaliland",
  description:
    "Sahal — suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo. Buy & sell cars, houses, land, and jobs in Somaliland.",
  keywords: [
    "suuqa Somaliland",
    "baabuur iibso Somaliland",
    "guri iibso Hargeysa",
    "dhul iibso Somaliland",
    "shaqo Somaliland",
    "marketplace Somaliland",
    "Sahal marketplace",
    "Somalia classifieds",
    "buy sell Somaliland",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: "https://www.sahal.one",
  },
  openGraph: {
    title: "Sahal Marketplace — Somaliland",
    description:
      "Suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo.",
    url: "https://www.sahal.one",
    siteName: "Sahal",
    images: [
      {
        url: "https://www.sahal.one/sahal.png",
        width: 1200,
        height: 630,
        alt: "Sahal Marketplace — Somaliland",
      },
    ],
    locale: "so_SO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sahal Marketplace — Somaliland",
    description:
      "Suuqa onlinka ugu weyn Somaliland. Iibso ama gado baabuur, guri, dhul, alaab, iyo shaqo.",
    images: ["https://www.sahal.one/sahal.png"],
  },
};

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
  is_sold?: boolean;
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
      is_sold: details.is_sold || false,
      created_at: row.created_at ?? null,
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
            <HomeSections
              carListings={carListings}
              houseListings={houseListings}
              landListings={landListings}
              otherListings={otherListings}
            />
          </div>

          <aside className="lg:sticky lg:top-24">
            <WeatherWidget />
          </aside>
        </div>
      </div>
    </div>
  );
}
