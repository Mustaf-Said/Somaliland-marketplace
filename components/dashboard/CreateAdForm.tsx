"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/api/supabaseClient";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/Button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2, Upload, X } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

type EditableAnnouncement = {
  id: number;
  title?: string | null;
  content?: string | null;
  category?: string | null;
  listing_type?: string | null;
  city?: string | null;
  price?: number | null;
  details?: Record<string, any> | null;
  status?: string | null;
};

type CreateAdFormProps = {
  onSuccess?: () => void;
  guestSuccessRedirectUrl?: string;
  initialAd?: EditableAnnouncement | null;
  onCancel?: () => void;
};

const DEFAULT_LISTING_IMAGE_BY_TYPE: Record<string, string> = {
  car: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=600",
  house: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600",
  land: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600",
  other: "/contactMe.jpg"
};

const getErrorMessage = (error: unknown) => {
  if (!error) {
    return "Unknown error";
  }

  if (typeof error === "string") {
    return error;
  }

  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object") {
    const candidate = error as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
    };

    const parts = [candidate.message, candidate.details, candidate.hint, candidate.code]
      .filter(Boolean)
      .map((value) => String(value));

    if (parts.length > 0) {
      return parts.join(" | ");
    }

    const ownProps = Object.getOwnPropertyNames(error);
    if (ownProps.length > 0) {
      const serialized = ownProps
        .map((key) => {
          const value = (error as Record<string, unknown>)[key];
          return `${key}: ${String(value)}`;
        })
        .join(", ");

      if (serialized) {
        return serialized;
      }
    }
  }

  return "Unknown error";
};

const ensureProfileExists = async (userId: string) => {
  const { data: existingProfile, error: profileReadError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (profileReadError) {
    return {
      ok: false,
      message: getErrorMessage(profileReadError)
    };
  }

  if (existingProfile?.id) {
    return { ok: true };
  }

  const { data: authData } = await supabase.auth.getUser();
  const authUser = authData.user;

  const { error: profileInsertError } = await supabase.from("profiles").insert({
    id: userId,
    email: authUser?.email || null,
    full_name: authUser?.user_metadata?.full_name || null
  });

  if (profileInsertError) {
    return {
      ok: false,
      message: getErrorMessage(profileInsertError)
    };
  }

  return { ok: true };
};

export default function CreateAdForm({ onSuccess, guestSuccessRedirectUrl, initialAd, onCancel }: CreateAdFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const f = t.form;
  const [type, setType] = useState("car");
  const [data, setData] = useState<Record<string, any>>({});
  const [images, setImages] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");

  const set = (key: string, val: any) => setData((prev) => ({ ...prev, [key]: val }));

  useEffect(() => {
    if (!initialAd) {
      setType("car");
      setData({});
      setImages([]);
      setImageUrlInput("");
      return;
    }

    const details = initialAd.details || {};
    const resolvedType = initialAd.category || "other";

    setType(resolvedType);
    setData({
      title: initialAd.title || "",
      city: initialAd.city || details.city || "",
      price: initialAd.price ?? details.price ?? "",
      listing_type: initialAd.listing_type || details.listing_type || "sell",
      contact_name: details.contact_name || "",
      contact_phone: details.contact_phone || "",
      contact_email: details.contact_email || "",
      brand: details.brand || details.car_name || "",
      model: details.model || "",
      year: details.year || details.car_year || "",
      mileage: details.mileage || details.mileage_km || "",
      condition: details.condition || "used",
      fuel_type: details.fuel_type || "",
      transmission: details.transmission || "",
      property_type: details.property_type || "apartment",
      rooms: details.rooms || "",
      bathrooms: details.bathrooms || "",
      area_sqm: details.area_sqm || "",
      address: details.address || "",
      land_type: details.land_type || "residential",
      location_details: details.location_details || "",
      description: initialAd.content || details.item_details || ""
    });

    const nextImages = Array.isArray(details.images)
      ? details.images.filter((value): value is string => typeof value === "string")
      : [];
    setImages(nextImages);
    setImageUrlInput("");
  }, [initialAd]);

  useEffect(() => {
    let isMounted = true;
    const loadUser = async () => {
      const { data, error } = await supabase.auth.getUser();
      if (!isMounted) return;
      if (error) {
        setUserId(null);
        return;
      }
      setUserId(data.user?.id || null);
    };
    loadUser();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id || null);
    });
    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) {
      return;
    }
    setUploading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token || null;

      const uploadedUrls: string[] = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload-image", {
          method: "POST",
          headers: accessToken
            ? {
              Authorization: `Bearer ${accessToken}`
            }
            : undefined,
          body: formData
        });

        const result = await response.json();

        if (!response.ok || !result?.url) {
          console.error(result);
          toast.error(`Failed to upload ${file.name}. ${result?.error || "Please try again."}`);
          continue;
        }

        uploadedUrls.push(result.url);
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls]);
      }
    } finally {
      setUploading(false);
    }
  };

  const revokeObjectUrl = (url: string) => {
    if (url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      const removed = prev[idx];
      if (removed) {
        revokeObjectUrl(removed);
      }
      return next;
    });
  };

  const addImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput("");
  };

  const handleSubmit = async () => {
    const isGuestSubmission = !userId;
    const isEditMode = !!initialAd;
    const title = String(data.title || "").trim();
    const city = String(data.city || "").trim();
    const description = String(data.description || "").trim();
    const price = Number(data.price);

    if (!title || !city || !Number.isFinite(price) || price <= 0) {
      toast.error(f.validationBase);
      return;
    }

    if (type === "car") {
      const brand = String(data.brand || "").trim();
      const model = String(data.model || "").trim();
      const year = Number(data.year);
      const mileage = String(data.mileage || "").trim();
      const fuelType = String(data.fuel_type || "").trim();
      const transmission = String(data.transmission || "").trim();
      if (!brand || !model || !year || !mileage || !fuelType || !transmission) {
        toast.error(f.validationCarFields);
        return;
      }
    }

    if (type === "house") {
      const rooms = String(data.rooms || "").trim();
      const bathrooms = String(data.bathrooms || "").trim();
      const area = String(data.area_sqm || "").trim();
      if (!rooms || !bathrooms || !area) {
        toast.error(f.validationHouseFields);
        return;
      }
    }

    if (type === "land") {
      const area = String(data.area_sqm || "").trim();
      const locationDetails = String(data.location_details || "").trim();
      if (!area || !locationDetails) {
        toast.error(f.validationLandFields);
        return;
      }
    }

    if (type === "other" && !description) {
      toast.error(f.validationOtherFields);
      return;
    }

    if (userId) {
      const profileState = await ensureProfileExists(userId);
      if (!profileState.ok) {
        toast.error(`Your profile is not ready yet. ${profileState.message}`);
        return;
      }
    }

    setSaving(true);
    const cleanImages = images.filter((url) => !url.startsWith("blob:"));
    const defaultImage = DEFAULT_LISTING_IMAGE_BY_TYPE[type] || DEFAULT_LISTING_IMAGE_BY_TYPE.other;
    const finalImages = cleanImages.length > 0 ? cleanImages : [defaultImage];

    const baseDetails = {
      city: data.city || null,
      price: Number(data.price) || 0,
      listing_type: data.listing_type || "sell",
      contact_name: data.contact_name || null,
      contact_phone: data.contact_phone || null,
      contact_email: data.contact_email || null,
      images: finalImages
    };

    let details: Record<string, any> = { ...baseDetails };
    if (type === "car") {
      details = {
        ...details,
        brand: data.brand || null,
        car_name: data.brand || null,
        model: data.model || null,
        year: Number(data.year) || null,
        car_year: Number(data.year) || null,
        mileage: Number(data.mileage) || null,
        mileage_km: Number(data.mileage) || null,
        condition: data.condition || "used",
        fuel_type: data.fuel_type || null,
        transmission: data.transmission || null,
        description: description || null
      };
    }
    if (type === "house") {
      details = {
        ...details,
        property_type: data.property_type || "apartment",
        rooms: Number(data.rooms) || null,
        bathrooms: Number(data.bathrooms) || null,
        area_sqm: Number(data.area_sqm) || null,
        address: data.address || null,
        description: description || null
      };
    }
    if (type === "land") {
      details = {
        ...details,
        land_type: data.land_type || "residential",
        area_sqm: Number(data.area_sqm) || null,
        location_details: data.location_details || null,
        description: description || null
      };
    }
    if (type === "other") {
      details = {
        ...details,
        condition: data.condition || "used",
        item_details: data.description || null,
        description: description || null
      };
    }

    const announcementPayload = {
      title,
      content: description,
      type: "listing",
      category: type,
      listing_type: data.listing_type || "sell",
      city,
      price,
      details,
      status: "pending"
    };

    const mutation = isEditMode
      ? supabase.from("announcements").update(announcementPayload).eq("id", initialAd.id)
      : supabase.from("announcements").insert({
        user_id: userId,
        ...announcementPayload
      });

    const { error } = await mutation;

    if (error) {
      const message = getErrorMessage(error);
      console.error("Failed to submit ad", error, message);
      if (message.includes("category_check") && type === "other") {
        toast.error("Database does not allow category 'other' yet. Run fix_announcements_category_check.sql in Supabase SQL Editor.");
      } else if (message.includes("listing_type_check")) {
        toast.error("Database does not allow this listing type yet. Run fix_listing_type_wanted.sql in Supabase SQL Editor.");
      } else if (message.includes("announcements_user_id_fkey") || message.includes("23503")) {
        toast.error("Account profile relation failed. If you are signed in, sign out and sign in again, then retry.");
      } else {
        toast.error(`Failed to submit ad. ${message}`);
      }
      setSaving(false);
      return;
    }

    toast.success(isEditMode ? "Ad updated and sent for approval!" : "Ad submitted for approval!");
    setData({});
    setImages((prev) => {
      prev.forEach(revokeObjectUrl);
      return [];
    });
    setSaving(false);

    if (isEditMode) {
      onCancel?.();
      return;
    }

    if (isGuestSubmission && guestSuccessRedirectUrl) {
      router.push(guestSuccessRedirectUrl);
      return;
    }

    onSuccess?.();
  };

  return (
    <div className="space-y-6">
      <div>
        <Label>{f.listingType}</Label>
        <Select value={type} onValueChange={(v) => { setType(v); setData({}); }}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="car">Car</SelectItem>
            <SelectItem value="house">House / Apartment</SelectItem>
            <SelectItem value="land">Land</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label>{f.title}</Label><Input value={data.title || ""} onChange={(e) => set("title", e.target.value)} /></div>
        <div><Label>{f.city}</Label><Input value={data.city || ""} onChange={(e) => set("city", e.target.value)} /></div>
        <div><Label>{f.price}</Label><Input type="number" value={data.price || ""} onChange={(e) => set("price", e.target.value)} /></div>
        <div>
          <Label>{f.sellRent}</Label>
          <Select value={data.listing_type || "sell"} onValueChange={(v) => set("listing_type", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="sell">{f.forSale}</SelectItem>
              <SelectItem value="rent">{f.forRent}</SelectItem>
              <SelectItem value="wanted">{f.wanted}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {type === "car" && (
          <>
            <div><Label>{f.carName}</Label><Input value={data.brand || ""} onChange={(e) => set("brand", e.target.value)} /></div>
            <div><Label>{f.model}</Label><Input value={data.model || ""} onChange={(e) => set("model", e.target.value)} /></div>
            <div><Label>{f.year}</Label><Input type="number" value={data.year || ""} onChange={(e) => set("year", e.target.value)} /></div>
            <div><Label>{f.mileageKm}</Label><Input type="number" value={data.mileage || ""} onChange={(e) => set("mileage", e.target.value)} /></div>
            <div>
              <Label>{f.condition}</Label>
              <Select value={data.condition || "used"} onValueChange={(v) => set("condition", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">{f.conditionNew}</SelectItem>
                  <SelectItem value="used">{f.conditionUsed}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{f.fuelType}</Label>
              <Select value={data.fuel_type || ""} onValueChange={(v) => set("fuel_type", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="petrol">{f.petrol}</SelectItem>
                  <SelectItem value="diesel">{f.diesel}</SelectItem>
                  <SelectItem value="electric">{f.electric}</SelectItem>
                  <SelectItem value="hybrid">{f.hybrid}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{f.transmission}</Label>
              <Select value={data.transmission || ""} onValueChange={(v) => set("transmission", v)}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">{f.manual}</SelectItem>
                  <SelectItem value="automatic">{f.automatic}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {type === "house" && (
          <>
            <div>
              <Label>{f.propertyType}</Label>
              <Select value={data.property_type || "apartment"} onValueChange={(v) => set("property_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="villa">{f.villa}</SelectItem>
                  <SelectItem value="apartment">{f.apartment}</SelectItem>
                  <SelectItem value="house">{f.houseType}</SelectItem>
                  <SelectItem value="studio">{f.studio}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{f.rooms}</Label><Input type="number" value={data.rooms || ""} onChange={(e) => set("rooms", e.target.value)} /></div>
            <div><Label>{f.bathrooms}</Label><Input type="number" value={data.bathrooms || ""} onChange={(e) => set("bathrooms", e.target.value)} /></div>
            <div><Label>{f.areaSqm}</Label><Input type="number" value={data.area_sqm || ""} onChange={(e) => set("area_sqm", e.target.value)} /></div>
          </>
        )}

        {type === "land" && (
          <>
            <div><Label>{f.areaSqm}</Label><Input type="number" value={data.area_sqm || ""} onChange={(e) => set("area_sqm", e.target.value)} /></div>
            <div>
              <Label>{f.landType}</Label>
              <Select value={data.land_type || "residential"} onValueChange={(v) => set("land_type", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="residential">{f.residential}</SelectItem>
                  <SelectItem value="commercial">{f.commercial}</SelectItem>
                  <SelectItem value="agricultural">{f.agricultural}</SelectItem>
                  <SelectItem value="industrial">{f.industrial}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div><Label>{f.locationDetails}</Label><Input value={data.location_details || ""} onChange={(e) => set("location_details", e.target.value)} /></div>
          </>
        )}

        {type === "other" && (
          <>
            <div>
              <Label>{f.condition}</Label>
              <Select value={data.condition || "used"} onValueChange={(v) => set("condition", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="new">{f.conditionNew}</SelectItem>
                  <SelectItem value="used">{f.conditionUsed}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        <div><Label>{f.name}</Label><Input value={data.contact_name || ""} onChange={(e) => set("contact_name", e.target.value)} /></div>
        <div><Label>{f.mobile}</Label><Input value={data.contact_phone || ""} onChange={(e) => set("contact_phone", e.target.value)} /></div>
        <div><Label>{f.contactEmail}</Label><Input value={data.contact_email || ""} onChange={(e) => set("contact_email", e.target.value)} /></div>
      </div>

      <div>
        <Label>{type === "other" ? f.descriptionOther : f.description}</Label>
        <Textarea value={data.description || ""} onChange={(e) => set("description", e.target.value)} rows={4} />
      </div>

      <div>
        <Label>{f.images}</Label>
        <div className="flex flex-col sm:flex-row gap-2 mt-2">
          <Input
            placeholder={f.pasteImageUrl}
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
          />
          <Button type="button" variant="outline" onClick={addImageUrl}>
            {f.addUrl}
          </Button>
        </div>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          {f.uploadHint}
        </p>
        <div className="flex flex-wrap gap-3 mt-2">
          {images.map((img, i) => (
            <div key={i} className="relative w-24 h-24 rounded-xl overflow-hidden border border-[var(--border)]">
              <img src={img} alt="" className="w-full h-full object-cover" />
              <button onClick={() => removeImage(i)} className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
          <label className="w-24 h-24 rounded-xl border-2 border-dashed border-[var(--border)] flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 transition-colors">
            {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5 text-[var(--text-secondary)]" />}
            <span className="text-[10px] text-[var(--text-secondary)] mt-1">Upload</span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        {initialAd && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>
            {f.cancelEdit}
          </Button>
        )}
        <Button onClick={handleSubmit} disabled={saving} className="bg-amber-500 hover:bg-amber-600 text-white">
          {saving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
          {initialAd ? f.update : f.submit}
        </Button>
      </div>
      {!userId && (
        <p className="text-xs text-[var(--text-secondary)]">{f.postingAsGuest}</p>
      )}
      <p className="text-xs text-[var(--text-secondary)]">{f.adminApproval}</p>
    </div>
  );
}
