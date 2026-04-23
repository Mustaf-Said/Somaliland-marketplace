"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { supabase } from "@/api/supabaseClient";
import CreateAdForm from "@/components/dashboard/CreateAdForm";
import WeatherWidget from "@/components/home/WeatherWidget";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Edit2, LayoutDashboard, Loader2, Mail, MessageCircle, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";

type EditableAd = {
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

type InboxMessage = {
  id: number;
  created_at: string;
  sender_email: string | null;
  recipient_email: string | null;
  message_preview: string | null;
  listing_id: number;
  announcements: {
    title: string | null;
  } | null;
};

type ThreadTarget = {
  listingId: number;
  listingTitle: string;
  counterpartEmail: string;
};

const DEFAULT_LISTING_IMAGE_BY_CATEGORY: Record<string, string> = {
  car: "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200",
  house: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200",
  land: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=200",
  other: "/contactMe.jpg"
};

function RelativeTime({ date }: { date?: string | null }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!date || !mounted) {
    return <>Recently</>;
  }

  return <>{moment(date).fromNow()}</>;
}

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("ads");
  const [editingAd, setEditingAd] = useState<EditableAd | null>(null);
  const [threadTarget, setThreadTarget] = useState<ThreadTarget | null>(null);
  const [threadDraft, setThreadDraft] = useState("");
  const [threadSending, setThreadSending] = useState(false);

  const { data: authUser, isLoading: authLoading } = useQuery({
    queryKey: ["dashboard-user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user || null;
    }
  });

  const userId = authUser?.id || null;
  const userEmail = authUser?.email || null;

  const { data: profile } = useQuery({
    queryKey: ["dashboard-profile", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", userId)
        .single();

      if (error) throw error;
      return data || null;
    }
  });

  const { data: myAds = [], isLoading: adsLoading } = useQuery({
    queryKey: ["my-ads", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, content, status, category, listing_type, city, price, details, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  const { data: inboxMessages = [] } = useQuery({
    queryKey: ["seller-inbox", userId, userEmail],
    enabled: !!userId && !!userEmail,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_seller_messages")
        .select("id, created_at, sender_email, recipient_email, message_preview, listing_id, announcements!contact_seller_messages_listing_id_fkey(title)")
        .or(`sender_email.eq.${userEmail},recipient_email.eq.${userEmail}`)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data || []) as InboxMessage[];
    }
  });

  const incomingMessages = useMemo(
    () => inboxMessages.filter((item) => item.recipient_email?.toLowerCase() === userEmail?.toLowerCase()),
    [inboxMessages, userEmail]
  );

  const messagesCount = incomingMessages.length;

  const { data: threadMessages = [] } = useQuery({
    queryKey: ["seller-thread", userId, threadTarget?.listingId, threadTarget?.counterpartEmail],
    enabled: !!userId && !!userEmail && !!threadTarget,
    queryFn: async () => {
      if (!threadTarget || !userEmail) {
        return [];
      }

      const counterpartEmail = threadTarget.counterpartEmail.toLowerCase();
      const currentEmail = userEmail.toLowerCase();
      const { data, error } = await supabase
        .from("contact_seller_messages")
        .select("id, created_at, sender_email, recipient_email, message_preview")
        .eq("listing_id", threadTarget.listingId)
        .or(`sender_email.eq.${currentEmail},recipient_email.eq.${currentEmail},sender_email.eq.${counterpartEmail},recipient_email.eq.${counterpartEmail}`)
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data || [];
    }
  });

  useEffect(() => {
    if (!userEmail || !userId) {
      return;
    }

    const inboxChannel = supabase
      .channel(`seller-inbox-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "contact_seller_messages",
          filter: `recipient_email=eq.${userEmail}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["seller-inbox", userId, userEmail] });
          if (threadTarget) {
            queryClient.invalidateQueries({ queryKey: ["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] });
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "contact_seller_messages",
          filter: `sender_email=eq.${userEmail}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["seller-inbox", userId, userEmail] });
          if (threadTarget) {
            queryClient.invalidateQueries({ queryKey: ["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(inboxChannel);
    };
  }, [queryClient, threadTarget, userEmail, userId]);

  const approvedCount = useMemo(() => myAds.filter((item: any) => item.status === "approved").length, [myAds]);

  const handleAdSubmitted = () => {
    queryClient.invalidateQueries({ queryKey: ["my-ads", userId] });
    setEditingAd(null);
    setActiveTab("ads");
  };

  const startEdit = (ad: EditableAd) => {
    setEditingAd(ad);
    setActiveTab("create");
  };

  const cancelEdit = () => {
    setEditingAd(null);
    setActiveTab("ads");
  };

  const openThread = (message: InboxMessage) => {
    if (!message.sender_email || !message.recipient_email) {
      return;
    }

    const currentEmail = (userEmail || "").toLowerCase();
    const counterpartEmail = message.sender_email.toLowerCase() === currentEmail
      ? message.recipient_email
      : message.sender_email;

    if (!counterpartEmail) {
      return;
    }

    setThreadTarget({
      listingId: message.listing_id,
      listingTitle: message.announcements?.title || `Listing #${message.listing_id}`,
      counterpartEmail,
    });
    setThreadDraft("");
    setActiveTab("messages");
  };

  const sendThreadReply = async () => {
    if (!threadTarget || !userEmail || !userId) {
      return;
    }

    if (!threadDraft.trim()) {
      toast.error("Skriv ett meddelande först.");
      return;
    }

    setThreadSending(true);
    try {
      const response = await fetch("/api/contact-seller", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingId: threadTarget.listingId,
          message: threadDraft.trim(),
          senderEmail: userEmail,
          senderUserId: userId,
          recipientEmail: threadTarget.counterpartEmail,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(payload?.error || "Could not send reply.");
      }

      setThreadDraft("");
      toast.success("Svar skickat.");
      queryClient.invalidateQueries({ queryKey: ["seller-inbox", userId, userEmail] });
      queryClient.invalidateQueries({ queryKey: ["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] });
    } catch (error: any) {
      toast.error(error?.message || "Kunde inte skicka svaret.");
    } finally {
      setThreadSending(false);
    }
  };

  const deleteAd = async (id: number) => {
    const confirmed = window.confirm("Delete this ad?");
    if (!confirmed) {
      return;
    }

    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete ad.");
      return;
    }

    if (editingAd?.id === id) {
      setEditingAd(null);
      setActiveTab("ads");
    }

    queryClient.invalidateQueries({ queryKey: ["my-ads", userId] });
    toast.success("Ad deleted.");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20">
          <LayoutDashboard className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Welcome{profile?.full_name ? `, ${profile.full_name}` : authUser?.email ? `, ${authUser.email}` : ""}
          </p>
          {messagesCount > 0 && activeTab !== "messages" && (
            <button
              type="button"
              onClick={() => setActiveTab("messages")}
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Mail className="w-3.5 h-3.5" />
              Du har {messagesCount} meddelande{messagesCount === 1 ? "" : "n"}. Klicka för att läsa.
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "My Ads", value: myAds.length },
          { label: "Messages", value: messagesCount },
          { label: "Favorites", value: 0 },
          { label: "Approved", value: approvedCount }
        ].map((stat) => (
          <Card key={stat.label} className="border border-[var(--border)]">
            <CardContent className="p-5">
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">{stat.label}</p>
              <p className="text-2xl font-black text-[var(--text-primary)] mt-1">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 min-w-0">
          <TabsList className="bg-[var(--bg-secondary)]">
            <TabsTrigger value="ads">My Ads</TabsTrigger>
            <TabsTrigger value="create">Create Ad</TabsTrigger>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
          </TabsList>

          <TabsContent value="ads">
            {authLoading || adsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
              </div>
            ) : myAds.length === 0 ? (
              <div className="text-center py-12 text-[var(--text-secondary)]">No ads yet. Create your first listing.</div>
            ) : (
              <div className="space-y-3">
                {myAds.map((item: any) => {
                  const details = item.details || {};
                  const category = item.category || "other";
                  const image = details.images?.[0] || DEFAULT_LISTING_IMAGE_BY_CATEGORY[category] || DEFAULT_LISTING_IMAGE_BY_CATEGORY.other;
                  const price = details.price ? `$${Number(details.price).toLocaleString()}` : "N/A";
                  const statusColor = item.status === "approved"
                    ? "bg-green-100 text-green-800"
                    : item.status === "rejected"
                      ? "bg-red-100 text-red-700"
                      : "bg-amber-100 text-amber-800";

                  return (
                    <div key={item.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                      <div className="w-14 h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm truncate">{item.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${statusColor} border-0 text-[10px]`}>{item.status}</Badge>
                          <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={item.created_at} /></span>
                        </div>
                      </div>
                      <div className="text-sm font-bold text-amber-600">{price}</div>
                      <div className="flex items-center gap-2">
                        <Button type="button" variant="outline" size="sm" onClick={() => startEdit(item as EditableAd)}>
                          <Edit2 className="w-4 h-4 mr-2" />
                          Edit
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => deleteAd(item.id)}>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="create">
            <Card className="border border-[var(--border)]">
              <CardContent className="p-6">
                <CreateAdForm
                  onSuccess={handleAdSubmitted}
                  onCancel={cancelEdit}
                  initialAd={editingAd}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="messages">
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
              Inkommande meddelanden visas bara för mottagaren. Om du skickar ett meddelande sparas det också i din trådvy här.
            </div>
            {inboxMessages.length === 0 ? (
              <div className="text-center py-16 text-[var(--text-secondary)]">
                <MessageCircle className="w-12 h-12 mx-auto opacity-30 mb-3" />
                <p>No messages yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inboxMessages.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openThread(item)}
                    className="w-full text-left bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 hover:border-amber-300 hover:shadow-sm transition"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-sm truncate">{item.announcements?.title || `Listing #${item.listing_id}`}</p>
                      <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={item.created_at} /></span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Från: {item.sender_email || "Registered user"}
                    </p>
                    <p className="text-sm mt-2 text-[var(--text-primary)] whitespace-pre-wrap">
                      {item.message_preview || "(No message content)"}
                    </p>
                    <p className="text-xs font-semibold text-amber-700 mt-2">Klicka för att läsa och svara</p>
                  </button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites">
            <div className="text-center py-16 text-[var(--text-secondary)]">
              <Star className="w-12 h-12 mx-auto opacity-30 mb-3" />
              <p>No favorites yet</p>
            </div>
          </TabsContent>
        </Tabs>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <WeatherWidget />
        </aside>
      </div>

      <Dialog open={!!threadTarget} onOpenChange={(open) => !open && setThreadTarget(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{threadTarget?.listingTitle || "Meddelande"}</DialogTitle>
            <DialogDescription>
              Läs meddelandet och svara direkt. Tråden uppdateras automatiskt när båda är online.
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
            {threadMessages.length === 0 ? (
              <div className="text-sm text-[var(--text-secondary)]">Inga meddelanden i den här tråden ännu.</div>
            ) : (
              threadMessages.map((item: any) => {
                const isMine = item.sender_email && userEmail && item.sender_email.toLowerCase() === userEmail.toLowerCase();
                return (
                  <div
                    key={item.id}
                    className={`max-w-[85%] rounded-2xl border px-4 py-3 ${isMine ? "ml-auto border-amber-200 bg-amber-50" : "border-[var(--border)] bg-[var(--bg-card)]"}`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      {isMine ? "Du" : item.sender_email || "Motpart"}
                    </p>
                    <p className="text-sm whitespace-pre-wrap text-[var(--text-primary)]">
                      {item.message_preview || "(No message content)"}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <Textarea
              placeholder="Skriv ett svar..."
              value={threadDraft}
              onChange={(e) => setThreadDraft(e.target.value)}
              rows={4}
            />
            <Button
              type="button"
              onClick={sendThreadReply}
              disabled={threadSending}
              className="w-full bg-amber-500 hover:bg-amber-600 text-white"
            >
              {threadSending ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Mail className="w-4 h-4 mr-2" />}
              Svara i chatten
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
