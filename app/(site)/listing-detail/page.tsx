"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  User
} from "lucide-react";

function ListingDetailContent() {
  const searchParams = useSearchParams();
  const [imgIdx, setImgIdx] = useState(0);
  const [msgBody, setMsgBody] = useState("");
  const [sending, setSending] = useState(false);
  const [alreadySentToSeller, setAlreadySentToSeller] = useState(false);
  const [sentNow, setSentNow] = useState(false);
  const [viewerEmail, setViewerEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const id = searchParams.get("id");
  const type = searchParams.get("type") || "listing";

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing-detail", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, listing_type, category, details, city, price")
        .eq("id", Number(id))
        .eq("status", "approved")
        .single();

      if (error) throw error;
      const detailsRaw = data?.details ?? {};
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

      const price = details.price ?? data.price ?? 0;
      const city = details.city ?? data.city ?? "";
      const brand = details.brand ?? details.car_name ?? null;
      const year = details.year ?? details.car_year ?? null;
      const mileage = details.mileage ?? details.mileage_km ?? null;

      return {
        id: data.id,
        title: data.title,
        listing_type: data.listing_type || details.listing_type || "sell",
        category: data.category || type,
        images,
        price,
        currency: details.currency || "$",
        city,
        address: details.address || "",
        description: details.description || details.content || "",
        contact_name: details.contact_name || details.seller_name || "",
        contact_phone: details.contact_phone || "",
        contact_email: details.contact_email || "",
        brand,
        model: details.model,
        year,
        mileage,
        fuel_type: details.fuel_type,
        transmission: details.transmission,
        condition: details.condition,
        property_type: details.property_type,
        rooms: details.rooms,
        bathrooms: details.bathrooms,
        area_sqm: details.area_sqm,
        floor: details.floor,
        land_type: details.land_type,
        location_details: details.location_details
      };
    }
  });

  const images = useMemo(() => {
    if (!listing?.images || listing.images.length === 0) {
      return [
        listing?.category === "house"
          ? "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=900"
          : listing?.category === "other"
            ? "/contactMe.jpg"
            : listing?.category === "land"
              ? "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900"
              : "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=900"
      ];
    }
    return listing.images;
  }, [listing]);

  const getSellerSentKey = (contactEmail?: string) => {
    const normalized = (contactEmail || "").trim().toLowerCase();
    return `listing-contact-sent:${normalized}`;
  };

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) {
        return;
      }
      setViewerEmail(data?.user?.email || null);
      setAuthChecked(true);
    });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!listing?.contact_email || typeof window === "undefined" || !authChecked) {
      return;
    }

    // Guests are blocked from duplicate sends in this browser.
    if (viewerEmail) {
      setAlreadySentToSeller(false);
      setSentNow(false);
      return;
    }

    const key = getSellerSentKey(listing.contact_email);
    const hasSent = Boolean(window.localStorage.getItem(key));
    setAlreadySentToSeller(hasSent);
  }, [listing?.contact_email, authChecked, viewerEmail]);

  const sendMessage = async () => {
    if (!msgBody.trim()) {
      toast.error("Please write a message first.");
      return;
    }

    if (alreadySentToSeller && !viewerEmail) {
      toast.error("You have already sent a message to this seller.");
      return;
    }

    setSending(true);

    try {
      const { data: authData } = await supabase.auth.getUser();
      const senderEmail = authData?.user?.email || viewerEmail || null;
      const isGuestSender = !senderEmail;

      const response = await fetch("/api/contact-seller", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          listingId: listing.id,
          message: msgBody.trim(),
          senderEmail
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message = payload?.error || "Failed to send email.";
        throw new Error(message);
      }

      toast.success("Your email has been sent.");
      if (isGuestSender && listing?.contact_email && typeof window !== "undefined") {
        const key = getSellerSentKey(listing.contact_email);
        window.localStorage.setItem(key, new Date().toISOString());
        setAlreadySentToSeller(true);
        setSentNow(true);
      } else {
        setAlreadySentToSeller(false);
        setSentNow(false);
      }
      setMsgBody("");
    } catch (error: any) {
      toast.error(error?.message || "We could not send your email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-[var(--text-secondary)]">
        Listing not found.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <MapPin className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)]">Listing Details</h1>
          <p className="text-sm text-[var(--text-secondary)]">View listing information</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="relative rounded-2xl overflow-hidden aspect-[16/10]">
            <img src={images[imgIdx]} alt={listing.title} className="w-full h-full object-cover" />
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx((p) => (p - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={() => setImgIdx((p) => (p + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/50">
                  <ChevronRight className="w-5 h-5" />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_: string, i: number) => (
                    <div key={i} className={`w-2 h-2 rounded-full ${i === imgIdx ? "bg-white" : "bg-white/40"}`} />
                  ))}
                </div>
              </>
            )}
            <div className="absolute top-4 left-4">
              <Badge className={`${listing.listing_type === "rent" ? "bg-purple-500" : "bg-emerald-500"} text-white border-0 font-bold`}>
                {listing.listing_type === "rent" ? "For Rent" : "For Sale"}
              </Badge>
            </div>
          </div>

          <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-[var(--text-primary)]">{listing.title}</h1>
                <div className="flex items-center gap-1 text-[var(--text-secondary)] mt-1">
                  <MapPin className="w-4 h-4" /> {listing.city} {listing.address && `• ${listing.address}`}
                </div>
              </div>
              <p className="text-2xl md:text-3xl font-black text-amber-600">
                {listing.currency || "$"}{Number(listing.price || 0).toLocaleString()}
                {listing.listing_type === "rent" && <span className="text-sm font-normal">/mo</span>}
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-5 border-y border-[var(--border)]">
              {listing.category === "car" && (
                <>
                  {listing.brand && <div><p className="text-xs text-[var(--text-secondary)]">Brand</p><p className="font-bold">{listing.brand} {listing.model}</p></div>}
                  {listing.year && <div><p className="text-xs text-[var(--text-secondary)]">Year</p><p className="font-bold">{listing.year}</p></div>}
                  {listing.mileage && <div><p className="text-xs text-[var(--text-secondary)]">Mileage</p><p className="font-bold">{Number(listing.mileage).toLocaleString()} km</p></div>}
                  {listing.fuel_type && <div><p className="text-xs text-[var(--text-secondary)]">Fuel</p><p className="font-bold capitalize">{listing.fuel_type}</p></div>}
                  {listing.transmission && <div><p className="text-xs text-[var(--text-secondary)]">Transmission</p><p className="font-bold capitalize">{listing.transmission}</p></div>}
                  {listing.condition && <div><p className="text-xs text-[var(--text-secondary)]">Condition</p><p className="font-bold capitalize">{listing.condition}</p></div>}
                </>
              )}
              {listing.category === "house" && (
                <>
                  {listing.property_type && <div><p className="text-xs text-[var(--text-secondary)]">Type</p><p className="font-bold capitalize">{listing.property_type}</p></div>}
                  {listing.rooms && <div><p className="text-xs text-[var(--text-secondary)]">Rooms</p><p className="font-bold">{listing.rooms}</p></div>}
                  {listing.bathrooms && <div><p className="text-xs text-[var(--text-secondary)]">Bathrooms</p><p className="font-bold">{listing.bathrooms}</p></div>}
                  {listing.area_sqm && <div><p className="text-xs text-[var(--text-secondary)]">Area</p><p className="font-bold">{listing.area_sqm} m²</p></div>}
                  {listing.floor && <div><p className="text-xs text-[var(--text-secondary)]">Floor</p><p className="font-bold">{listing.floor}</p></div>}
                </>
              )}
              {listing.category === "land" && (
                <>
                  {listing.area_sqm && <div><p className="text-xs text-[var(--text-secondary)]">Area</p><p className="font-bold">{listing.area_sqm} m²</p></div>}
                  {listing.land_type && <div><p className="text-xs text-[var(--text-secondary)]">Land Type</p><p className="font-bold capitalize">{listing.land_type}</p></div>}
                  {listing.location_details && <div><p className="text-xs text-[var(--text-secondary)]">Location</p><p className="font-bold">{listing.location_details}</p></div>}
                </>
              )}
              {listing.category === "other" && (
                <>
                  {listing.condition && <div><p className="text-xs text-[var(--text-secondary)]">Condition</p><p className="font-bold capitalize">{listing.condition}</p></div>}
                </>
              )}
            </div>

            {listing.description && (
              <div className="mt-5">
                <h3 className="font-bold mb-2">Description</h3>
                <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{listing.description}</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border)] p-6">
            <h3 className="font-bold text-lg mb-4">Contact Seller</h3>
            {listing.contact_name && (
              <p className="flex items-center gap-2 text-sm mb-3 text-[var(--text-secondary)]">
                <User className="w-4 h-4" /> {listing.contact_name}
              </p>
            )}
            {listing.contact_phone && (
              <a href={`tel:${listing.contact_phone}`} className="flex items-center gap-2 text-sm mb-3 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                <Phone className="w-4 h-4" /> {listing.contact_phone}
              </a>
            )}
            {listing.contact_email && (
              <p className="flex items-center gap-2 text-sm mb-4 text-[var(--text-secondary)]">
                <Mail className="w-4 h-4" /> {listing.contact_email}
              </p>
            )}
            {alreadySentToSeller && !viewerEmail ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 mt-0.5 text-emerald-600" />
                  <div>
                    <p className="font-bold text-emerald-900">
                      {sentNow ? "Your message was sent successfully." : "You already contacted this seller."}
                    </p>
                    <p className="text-sm mt-1 text-emerald-800">
                      {sentNow
                        ? "Thanks! The seller has received your message."
                        : "You can contact this seller again later if needed."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.error("You have already sent a message to this seller.")}
                  className="mt-3 text-sm font-semibold text-emerald-900 underline underline-offset-4"
                >
                  Send again
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <Textarea
                  placeholder="Write your message..."
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  rows={4}
                />
                <Button onClick={sendMessage} disabled={sending} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                  Send Message
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

const ListingDetailFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <Loader2 className="w-8 h-8 animate-spin text-[var(--text-secondary)]" />
  </div>
)

export default function ListingDetail() {
  return (
    <Suspense fallback={<ListingDetailFallback />}>
      <ListingDetailContent />
    </Suspense>
  )
}
