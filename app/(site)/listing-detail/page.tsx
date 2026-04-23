"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  CheckCircle2,
  User,
  Circle
} from "lucide-react";

function ListingDetailContent() {
  const searchParams = useSearchParams();
  const [imgIdx, setImgIdx] = useState(0);
  const [msgBody, setMsgBody] = useState("");
  const [sending, setSending] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [viewerUserId, setViewerUserId] = useState<string | null>(null);
  const [viewerEmail, setViewerEmail] = useState<string | null>(null);
  const [sellerOnline, setSellerOnline] = useState(false);
  const [presenceStatus, setPresenceStatus] = useState<"connecting" | "connected" | "error">("connecting");

  const id = searchParams.get("id");
  const type = searchParams.get("type") || "listing";

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing-detail", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, listing_type, category, details, city, price, user_id")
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
        user_id: data.user_id,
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

  useEffect(() => {
    let mounted = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) {
        return;
      }
      setViewerUserId(data?.user?.id || null);
      setViewerEmail(data?.user?.email || null);
    });

    return () => {
      mounted = false;
    };
  }, []);

  const sellerHasAccount = Boolean(listing?.user_id);
  const viewerHasAccount = Boolean(viewerUserId);
  const isOwnListing = Boolean(viewerUserId && listing?.user_id && viewerUserId === listing.user_id);
  const canUseInternalMessage = Boolean(viewerHasAccount && sellerHasAccount && !isOwnListing);
  const canUseMailto = Boolean(listing?.contact_email);

  const { data: sellerProfile } = useQuery({
    queryKey: ["listing-seller-profile", listing?.user_id],
    enabled: !!listing?.user_id,
    queryFn: async () => {
      if (!listing?.user_id) {
        return null;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("email")
        .eq("id", listing.user_id)
        .maybeSingle();

      if (error) {
        throw error;
      }

      return data;
    },
  });

  const sellerAccountEmail = useMemo(() => {
    const email = sellerProfile?.email;
    return typeof email === "string" && email.trim().length > 0 ? email.trim().toLowerCase() : null;
  }, [sellerProfile?.email]);

  useEffect(() => {
    if (!sellerAccountEmail || !viewerEmail || !viewerUserId || !listing?.id) {
      setSellerOnline(false);
      setPresenceStatus("connecting");
      return;
    }

    const currentEmail = viewerEmail.toLowerCase();
    const participantsKey = [currentEmail, sellerAccountEmail].sort().join("::");
    const presenceRoom = `seller-presence-${listing.id}-${participantsKey}`;

    const presenceChannel = supabase.channel(presenceRoom, {
      config: {
        presence: {
          key: viewerUserId,
        },
      },
    });

    const syncPresence = () => {
      const state = presenceChannel.presenceState() as Record<string, Array<Record<string, unknown>>>;
      let isSellerOnline = false;

      for (const metas of Object.values(state)) {
        for (const meta of metas || []) {
          const metaEmail = typeof meta.userEmail === "string" ? meta.userEmail.toLowerCase() : "";
          if (metaEmail === sellerAccountEmail) {
            isSellerOnline = true;
            break;
          }
        }
        if (isSellerOnline) {
          break;
        }
      }

      setSellerOnline(isSellerOnline);
    };

    presenceChannel
      .on("presence", { event: "sync" }, syncPresence)
      .on("presence", { event: "join" }, syncPresence)
      .on("presence", { event: "leave" }, syncPresence)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setPresenceStatus("connected");
          await presenceChannel.track({
            userId: viewerUserId,
            userEmail: currentEmail,
            listingId: listing.id,
            onlineAt: new Date().toISOString(),
          });
          syncPresence();
          return;
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setPresenceStatus("error");
          setSellerOnline(false);
          return;
        }

        setPresenceStatus("connecting");
      });

    return () => {
      void presenceChannel.untrack?.();
      supabase.removeChannel(presenceChannel);
    };
  }, [sellerAccountEmail, listing?.id, viewerEmail, viewerUserId]);

  const sendMessage = async () => {
    if (!canUseInternalMessage) {
      toast.error("Du kan bara chatta när både du och säljaren har konto.");
      return;
    }

    if (!msgBody.trim()) {
      toast.error("Please write a message first.");
      return;
    }

    setSending(true);

    try {
      const response = await fetch("/api/contact-seller", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          listingId: listing.id,
          message: msgBody.trim(),
          senderEmail: viewerEmail,
          senderUserId: viewerUserId,
          recipientEmail: sellerAccountEmail || listing.contact_email
        })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message = payload?.error || "Failed to send email.";
        throw new Error(message);
      }

      toast.success("Meddelandet skickades till säljaren.");
      setMsgBody("");
      setChatOpen(false);
    } catch (error: any) {
      toast.error(error?.message || "Vi kunde inte skicka meddelandet.");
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
            <div className="mb-4 flex items-center gap-2 text-sm">
              <span className={`inline-flex h-2.5 w-2.5 rounded-full ${sellerOnline ? "bg-emerald-500" : "bg-slate-400"}`} />
              <span className="text-[var(--text-secondary)]">
                {sellerOnline ? "Säljaren är online" : "Säljaren är offline"}
              </span>
              <span className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]/70">
                {presenceStatus === "connected"
                  ? "Live"
                  : presenceStatus === "error"
                    ? "Offline status"
                    : "Kopplar upp"}
              </span>
            </div>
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
            <Dialog open={chatOpen} onOpenChange={setChatOpen}>
              <DialogTrigger asChild>
                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                  <Send className="w-4 h-4 mr-2" />
                  Chata med säljaren
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                {canUseInternalMessage ? (
                  <>
                    <DialogHeader>
                      <DialogTitle>Chata med säljaren</DialogTitle>
                      <DialogDescription>
                        Skriv ett meddelande till säljaren. Tråden uppdateras live när båda är online.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Skriv ditt meddelande..."
                        value={msgBody}
                        onChange={(e) => setMsgBody(e.target.value)}
                        rows={5}
                      />
                      <Button onClick={sendMessage} disabled={sending} className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                        {sending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                        Skicka meddelande
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    <DialogHeader>
                      <DialogTitle>Chat ej tillgänglig</DialogTitle>
                    </DialogHeader>
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-3">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 mt-0.5 text-amber-700" />
                        <div className="text-sm text-amber-900">
                          {!viewerHasAccount && (
                            <p>Om du vill chatta med säljaren behöver du skapa konto och logga in.</p>
                          )}
                          {viewerHasAccount && !sellerHasAccount && (
                            <p>Den här säljaren har inget konto. Chat är därför inte tillgänglig.</p>
                          )}
                          {isOwnListing && (
                            <p>Det här är din annons. Du kan inte skicka meddelande till dig själv.</p>
                          )}
                          <p className="mt-1">Du kan kontakta via e-post med knappen nedan.</p>
                        </div>
                      </div>

                      {!viewerHasAccount && (
                        <Button asChild className="w-full" variant="outline">
                          <Link href="/auth">Skapa konto för att chatta</Link>
                        </Button>
                      )}

                      {canUseMailto && (
                        <Button asChild className="w-full bg-amber-500 hover:bg-amber-600 text-white">
                          <a href={`mailto:${listing.contact_email}`}>
                            <Mail className="w-4 h-4 mr-2" />
                            Kontakta via e-post
                          </a>
                        </Button>
                      )}
                    </div>
                  </>
                )}
              </DialogContent>
            </Dialog>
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
