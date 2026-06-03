"use client";

import { useEffect, useMemo, useState, useRef } from "react";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Edit2, Heart, LayoutDashboard, Loader2, Mail, MapPin, MessageCircle, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { createPageUrl } from "@/utils";
import { useFavoriteListings, useFavorites } from "@/lib/useFavorites";
import { toast } from "sonner";
import { useLanguage } from "@/lib/LanguageContext";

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

type ConversationSummary = {
  key: string;
  listingId: number;
  listingTitle: string;
  counterpartEmail: string;
  latestMessageId: number;
  latestMessagePreview: string | null;
  latestCreatedAt: string;
  latestSenderEmail: string | null;
  unreadCount: number;
};

function toListingId(value: unknown): number | null {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function isThreadMessageForPair(
  message: {
    sender_email?: string | null;
    recipient_email?: string | null;
    listing_id?: number | string | null;
  },
  listingId: number,
  currentEmail: string,
  counterpartEmail: string
) {
  if (!message || toListingId(message.listing_id) !== toListingId(listingId)) {
    return false;
  }

  const sender = message.sender_email?.toLowerCase() || "";
  const recipient = message.recipient_email?.toLowerCase() || "";

  return (
    (sender === currentEmail && recipient === counterpartEmail) ||
    (sender === counterpartEmail && recipient === currentEmail)
  );
}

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
  const { t } = useLanguage();
  const d = t.dashboard;
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("ads");
  const [editingAd, setEditingAd] = useState<EditableAd | null>(null);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [threadTarget, setThreadTarget] = useState<ThreadTarget | null>(null);
  const [threadDraft, setThreadDraft] = useState("");
  const [threadSending, setThreadSending] = useState(false);
  const [counterpartOnline, setCounterpartOnline] = useState(false);
  const [threadConnectionStatus, setThreadConnectionStatus] = useState<"connecting" | "connected" | "error">("connecting");
  const [seenMap, setSeenMap] = useState<Record<string, number>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
  const normalizedUserEmail = userEmail?.toLowerCase() || null;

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

  const { favoritesCount, toggleFavorite } = useFavorites();
  const { data: favoriteListings = [], isLoading: favoritesLoading } = useFavoriteListings();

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
    enabled: !!userId && !!normalizedUserEmail,
    // Poll every 10s so the inbox stays fresh even if Supabase Realtime
    // (postgres_changes) is not wired up for the table / RLS blocks events.
    refetchInterval: 10000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_seller_messages")
        .select("id, created_at, sender_email, recipient_email, message_preview, listing_id, announcements!contact_seller_messages_listing_id_fkey(title)")
        .or(`sender_email.eq.${normalizedUserEmail},recipient_email.eq.${normalizedUserEmail}`)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return (data || []) as InboxMessage[];
    }
  });

  useEffect(() => {
    if (!userEmail || typeof window === "undefined") {
      return;
    }

    const storageKey = `dashboard-chat-seen:${userEmail.toLowerCase()}`;
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      setSeenMap({});
      return;
    }

    try {
      const parsed = JSON.parse(raw) as Record<string, number>;
      setSeenMap(parsed || {});
    } catch {
      setSeenMap({});
    }
  }, [userEmail]);

  const conversationSummaries = useMemo(() => {
    if (!userEmail) {
      return [] as ConversationSummary[];
    }

    const currentEmail = userEmail.toLowerCase();
    const grouped = new Map<string, ConversationSummary>();

    for (const item of inboxMessages) {
      const sender = item.sender_email?.toLowerCase() || "";
      const recipient = item.recipient_email?.toLowerCase() || "";
      const counterpart = sender === currentEmail ? recipient : sender;

      if (!counterpart) {
        continue;
      }

      const key = `${item.listing_id}::${counterpart}`;
      const existing = grouped.get(key);
      const isUnreadIncoming = recipient === currentEmail && item.id > (seenMap[key] || 0);

      if (!existing) {
        grouped.set(key, {
          key,
          listingId: item.listing_id,
          listingTitle: item.announcements?.title || `Listing #${item.listing_id}`,
          counterpartEmail: counterpart,
          latestMessageId: item.id,
          latestMessagePreview: item.message_preview,
          latestCreatedAt: item.created_at,
          latestSenderEmail: item.sender_email,
          unreadCount: isUnreadIncoming ? 1 : 0,
        });
        continue;
      }

      const existingTs = new Date(existing.latestCreatedAt).getTime();
      const currentTs = new Date(item.created_at).getTime();
      if (currentTs > existingTs || (currentTs === existingTs && item.id > existing.latestMessageId)) {
        existing.latestMessageId = item.id;
        existing.latestMessagePreview = item.message_preview;
        existing.latestCreatedAt = item.created_at;
        existing.latestSenderEmail = item.sender_email;
      }

      if (isUnreadIncoming) {
        existing.unreadCount += 1;
      }
    }

    return Array.from(grouped.values()).sort(
      (a, b) => new Date(b.latestCreatedAt).getTime() - new Date(a.latestCreatedAt).getTime()
    );
  }, [inboxMessages, seenMap, userEmail]);

  const unreadConversationsCount = useMemo(
    () => conversationSummaries.filter((item) => item.unreadCount > 0).length,
    [conversationSummaries]
  );

  const totalConversationsCount = conversationSummaries.length;

  const { data: threadMessages = [] } = useQuery({
    queryKey: ["seller-thread", userId, threadTarget?.listingId, threadTarget?.counterpartEmail],
    enabled: !!userId && !!normalizedUserEmail && !!threadTarget,
    // Aggressive polling while a thread is open so new messages show up even
    // if Supabase Realtime doesn't push events (e.g. table not in publication,
    // RLS blocking the payload, or transient websocket issues).
    refetchInterval: 3000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      if (!threadTarget || !normalizedUserEmail) {
        return [];
      }

      const counterpartEmail = threadTarget.counterpartEmail.toLowerCase();
      const currentEmail = normalizedUserEmail;
      const { data, error } = await supabase
        .from("contact_seller_messages")
        .select("id, created_at, sender_email, recipient_email, message_preview")
        .eq("listing_id", threadTarget.listingId)
        .or(`and(sender_email.eq.${currentEmail},recipient_email.eq.${counterpartEmail}),and(sender_email.eq.${counterpartEmail},recipient_email.eq.${currentEmail})`)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Merge any optimistic rows (negative ids from sendThreadReply) that
      // haven't been confirmed by the server yet so they don't disappear
      // when polling overwrites the cache.
      const previous = queryClient.getQueryData<any[]>([
        "seller-thread",
        userId,
        threadTarget.listingId,
        threadTarget.counterpartEmail,
      ]);
      const optimistic = (previous || []).filter(
        (item) =>
          typeof item?.id === "number" &&
          item.id < 0 &&
          !(data || []).some(
            (server) =>
              server.message_preview === item.message_preview &&
              server.sender_email?.toLowerCase() === item.sender_email?.toLowerCase()
          )
      );

      return [...(data || []), ...optimistic];
    }
  });

  useEffect(() => {
    if (!normalizedUserEmail || !userId) {
      return;
    }

    const currentEmail = normalizedUserEmail;
    const inboxQueryKey = ["seller-inbox", userId, userEmail] as const;
    const threadQueryKey = threadTarget
      ? (["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] as const)
      : null;

    const upsertInboxMessage = (nextMessage: {
      id?: number;
      created_at?: string;
      sender_email?: string | null;
      recipient_email?: string | null;
      message_preview?: string | null;
      listing_id?: number | string | null;
    }) => {
      const nextListingId = toListingId(nextMessage?.listing_id);
      if (!nextMessage?.id || !nextListingId) {
        return;
      }

      const sender = nextMessage.sender_email?.toLowerCase() || "";
      const recipient = nextMessage.recipient_email?.toLowerCase() || "";

      if (sender !== currentEmail && recipient !== currentEmail) {
        return;
      }

      queryClient.setQueryData(inboxQueryKey, (current: InboxMessage[] | undefined) => {
        const existing = current || [];
        if (existing.some((item) => item.id === nextMessage.id)) {
          return existing;
        }

        return [
          {
            id: nextMessage.id,
            created_at: nextMessage.created_at || new Date().toISOString(),
            sender_email: nextMessage.sender_email || null,
            recipient_email: nextMessage.recipient_email || null,
            message_preview: nextMessage.message_preview || null,
            listing_id: nextListingId,
            announcements: null,
          },
          ...existing,
        ];
      });

      if (threadQueryKey && nextListingId === threadTarget?.listingId) {
        const threadCurrentEmail = normalizedUserEmail;
        const threadCounterpartEmail = threadTarget?.counterpartEmail?.toLowerCase() || "";
        if (!threadTarget || !threadCounterpartEmail) {
          return;
        }

        if (!isThreadMessageForPair(nextMessage, threadTarget.listingId, threadCurrentEmail, threadCounterpartEmail)) {
          return;
        }

        queryClient.setQueryData(threadQueryKey, (current: any[] | undefined) => {
          const existing = current || [];
          if (existing.some((item) => item.id === nextMessage.id)) {
            return existing;
          }

          return [
            ...existing,
            {
              id: nextMessage.id,
              created_at: nextMessage.created_at || new Date().toISOString(),
              sender_email: nextMessage.sender_email || null,
              recipient_email: nextMessage.recipient_email || null,
              message_preview: nextMessage.message_preview || null,
              listing_id: nextListingId,
            },
          ];
        });
      }
    };

    const inboxChannel = supabase
      .channel(`seller-inbox-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "contact_seller_messages",
          filter: `recipient_email=eq.${normalizedUserEmail}`,
        },
        (payload) => {
          upsertInboxMessage(payload.new as any);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "contact_seller_messages",
          filter: `sender_email=eq.${normalizedUserEmail}`,
        },
        (payload) => {
          upsertInboxMessage(payload.new as any);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(inboxChannel);
    };
  }, [normalizedUserEmail, queryClient, threadTarget, userEmail, userId]);

  // Live chat: Subscribe to thread-specific messages for real-time updates
  useEffect(() => {
    if (!threadTarget || !normalizedUserEmail || !userId) {
      return;
    }

    const threadChannelName = `seller-thread-${userId}-${threadTarget.listingId}-${threadTarget.counterpartEmail.toLowerCase()}`;

    const threadQueryKey = ["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] as const;

    const threadChannel = supabase
      .channel(threadChannelName)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "contact_seller_messages",
          filter: `listing_id=eq.${threadTarget.listingId}`,
        },
        (payload) => {
          const nextMessage = payload.new as {
            id?: number;
            created_at?: string;
            sender_email?: string | null;
            recipient_email?: string | null;
            message_preview?: string | null;
            listing_id?: number | string | null;
          };

          const nextListingId = toListingId(nextMessage?.listing_id);

          if (!nextMessage?.id || nextListingId !== threadTarget.listingId) {
            return;
          }

          const currentEmail = normalizedUserEmail;
          const counterpartEmail = threadTarget.counterpartEmail.toLowerCase();
          if (!isThreadMessageForPair(nextMessage, threadTarget.listingId, currentEmail, counterpartEmail)) {
            return;
          }

          queryClient.setQueryData(threadQueryKey, (current: any[] | undefined) => {
            const existing = current || [];
            if (existing.some((item) => item.id === nextMessage.id)) {
              return existing;
            }

            return [
              ...existing,
              {
                id: nextMessage.id,
                created_at: nextMessage.created_at || new Date().toISOString(),
                sender_email: nextMessage.sender_email || null,
                recipient_email: nextMessage.recipient_email || null,
                message_preview: nextMessage.message_preview || null,
                listing_id: nextListingId,
              },
            ];
          });

          queryClient.invalidateQueries({ queryKey: threadQueryKey });
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          // Pull latest messages once when websocket is ready to avoid missing inserts during handshake.
          queryClient.invalidateQueries({ queryKey: threadQueryKey });
        }
      });

    return () => {
      supabase.removeChannel(threadChannel);
    };
  }, [normalizedUserEmail, threadTarget, userId, queryClient]);

  useEffect(() => {
    if (!threadTarget || !userEmail || !userId) {
      setCounterpartOnline(false);
      setThreadConnectionStatus("connecting");
      return;
    }

    const currentEmail = userEmail.toLowerCase();
    const counterpartEmail = threadTarget.counterpartEmail.toLowerCase();
    const participantsKey = [currentEmail, counterpartEmail].sort().join("::");
    const presenceRoom = `seller-presence-${threadTarget.listingId}-${participantsKey}`;

    const presenceChannel = supabase.channel(presenceRoom, {
      config: {
        presence: {
          key: userId,
        },
      },
    });

    const syncPresence = () => {
      const state = presenceChannel.presenceState() as Record<string, Array<Record<string, unknown>>>;
      let isCounterpartOnline = false;

      for (const metas of Object.values(state)) {
        for (const meta of metas || []) {
          const metaEmail = typeof meta.userEmail === "string" ? meta.userEmail.toLowerCase() : "";
          if (metaEmail === counterpartEmail) {
            isCounterpartOnline = true;
            break;
          }
        }
        if (isCounterpartOnline) {
          break;
        }
      }

      setCounterpartOnline(isCounterpartOnline);
    };

    presenceChannel
      .on("presence", { event: "sync" }, syncPresence)
      .on("presence", { event: "join" }, syncPresence)
      .on("presence", { event: "leave" }, syncPresence)
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setThreadConnectionStatus("connected");
          await presenceChannel.track({
            userId,
            userEmail: currentEmail,
            threadListingId: threadTarget.listingId,
            onlineAt: new Date().toISOString(),
          });
          syncPresence();
          return;
        }

        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") {
          setThreadConnectionStatus("error");
          setCounterpartOnline(false);
          return;
        }

        setThreadConnectionStatus("connecting");
      });

    return () => {
      void presenceChannel.untrack?.();
      supabase.removeChannel(presenceChannel);
    };
  }, [threadTarget, userEmail, userId]);

  // Auto-scroll to latest message in thread
  useEffect(() => {
    if (messagesEndRef.current) {
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 0);
    }
  }, [threadMessages]);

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

  const openThread = (conversation: ConversationSummary) => {
    const nextSeenMessageId = Math.max(seenMap[conversation.key] || 0, conversation.latestMessageId);

    setThreadTarget({
      listingId: conversation.listingId,
      listingTitle: conversation.listingTitle,
      counterpartEmail: conversation.counterpartEmail,
    });
    setThreadDraft("");
    setCounterpartOnline(false);
    setThreadConnectionStatus("connecting");
    setActiveTab("messages");

    if (!userEmail || typeof window === "undefined") {
      return;
    }

    const storageKey = `dashboard-chat-seen:${userEmail.toLowerCase()}`;
    setSeenMap((prev) => {
      const next = {
        ...prev,
        [conversation.key]: Math.max(prev[conversation.key] || 0, nextSeenMessageId),
      };

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage failures and keep the UI usable.
      }

      return next;
    });
  };

  const sendThreadReply = async () => {
    if (!threadTarget || !userEmail || !userId) {
      return;
    }

    if (!threadDraft.trim()) {
      toast.error(d.writeReply);
      return;
    }

    const tempId = -Date.now();
    const threadQueryKey = ["seller-thread", userId, threadTarget.listingId, threadTarget.counterpartEmail] as const;

    queryClient.setQueryData(threadQueryKey, (current: any[] | undefined) => {
      const existing = current || [];
      return [
        ...existing,
        {
          id: tempId,
          created_at: new Date().toISOString(),
          sender_email: userEmail,
          recipient_email: threadTarget.counterpartEmail,
          message_preview: threadDraft.trim(),
          listing_id: threadTarget.listingId,
        },
      ];
    });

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
      toast.success(d.sendReply);
      queryClient.invalidateQueries({ queryKey: ["seller-inbox", userId, userEmail] });
      queryClient.invalidateQueries({ queryKey: threadQueryKey });
    } catch (error: any) {
      toast.error(error?.message || d.sendReply);
    } finally {
      setThreadSending(false);
    }
  };

  const deleteAd = (id: number) => {
    setDeleteTargetId(id);
  };

  const confirmDelete = async () => {
    if (deleteTargetId === null) return;
    const id = deleteTargetId;
    setDeleteTargetId(null);

    const { error } = await supabase.from("announcements").delete().eq("id", id).eq("user_id", userId);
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

  const toggleSoldAd = async (item: any) => {
    const currentlySold = !!item.details?.is_sold;
    const { error } = await supabase
      .from("announcements")
      .update({ details: { ...item.details, is_sold: !currentlySold } })
      .eq("id", item.id)
      .eq("user_id", userId);

    if (error) {
      toast.error("Failed to update.");
      return;
    }

    queryClient.invalidateQueries({ queryKey: ["my-ads", userId] });
    toast.success(!currentlySold ? d.markAsSold : d.markAsAvailable);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/20 flex-shrink-0">
          <LayoutDashboard className="w-6 h-6 text-white" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-3xl font-black text-[var(--text-primary)]">{d.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] truncate">
            {t.topBar.welcome}{profile?.full_name ? `, ${profile.full_name}` : authUser?.email ? `, ${authUser.email}` : ""}
          </p>
          {unreadConversationsCount > 0 && activeTab !== "messages" && (
            <button
              type="button"
              onClick={() => setActiveTab("messages")}
              className="mt-2 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Mail className="w-3.5 h-3.5" />
              {unreadConversationsCount} {unreadConversationsCount === 1 ? d.unreadSingle : d.unreadPlural}. {d.unreadClick}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6 min-w-0">
          <TabsList className="bg-[var(--bg-secondary)] w-full sm:w-auto">
            <TabsTrigger value="ads" className="gap-2">
              {d.myAds}
              <span className="inline-flex items-center justify-center rounded-full bg-[var(--bg-card)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-primary)] border border-[var(--border)]">
                {myAds.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="messages" className="gap-2">
              {d.messages}
              <span
                className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold border ${unreadConversationsCount > 0
                  ? "bg-amber-500 text-white border-amber-500"
                  : "bg-[var(--bg-card)] text-[var(--text-primary)] border-[var(--border)]"
                  }`}
              >
                {totalConversationsCount}
              </span>
            </TabsTrigger>
            <TabsTrigger value="favorites" className="gap-2">
              {d.favorites}
              <span className="inline-flex items-center justify-center rounded-full bg-[var(--bg-card)] px-2 py-0.5 text-[11px] font-bold text-[var(--text-primary)] border border-[var(--border)]">
                {favoritesCount}
              </span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="ads">
            {authLoading || adsLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
              </div>
            ) : myAds.length === 0 ? (
              <div className="text-center py-12 text-[var(--text-secondary)]">{d.noAds}</div>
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

                  const isSold = !!details.is_sold;

                  return (
                    <div key={item.id} className={`bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-3 sm:p-4 flex items-center gap-3 sm:gap-4 ${isSold ? "opacity-70" : ""}`}>
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden flex-shrink-0 relative">
                        <img src={image} alt="" className="w-full h-full object-cover" />
                        {isSold && (
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                            <span className="text-[8px] font-black text-red-400 uppercase tracking-wider">{d.sold}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm truncate">{item.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge className={`${statusColor} border-0 text-[10px]`}>{item.status}</Badge>
                          {isSold && <Badge className="bg-red-600 text-white border-0 text-[10px]">{d.sold}</Badge>}
                          <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={item.created_at} /></span>
                        </div>
                        <div className="text-sm font-bold text-amber-600 mt-1 sm:hidden">{price}</div>
                      </div>
                      <div className="hidden sm:block text-sm font-bold text-amber-600 flex-shrink-0">{price}</div>
                      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                        <Button type="button" variant="outline" size="sm" onClick={() => startEdit(item as EditableAd)} className="px-2 sm:px-3">
                          <Edit2 className="w-4 h-4 sm:mr-2" />
                          <span className="hidden sm:inline">{d.edit}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => toggleSoldAd(item)}
                          className={`px-2 sm:px-3 ${isSold ? "border-red-300 text-red-700 hover:bg-red-50" : "border-emerald-300 text-emerald-700 hover:bg-emerald-50"}`}
                        >
                          <CheckCircle2 className="w-4 h-4 sm:mr-2" />
                          <span className="hidden sm:inline">{isSold ? d.markAsAvailable : d.markAsSold}</span>
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={() => deleteAd(item.id)} className="px-2 sm:px-3">
                          <Trash2 className="w-4 h-4 sm:mr-2" />
                          <span className="hidden sm:inline">{d.delete}</span>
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
            {/*  <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
              Inkommande meddelanden visas bara för mottagaren. Om du skickar ett meddelande sparas det också i din trådvy här.
            </div> */}
            {conversationSummaries.length === 0 ? (
              <div className="text-center py-16 text-[var(--text-secondary)]">
                <MessageCircle className="w-12 h-12 mx-auto opacity-30 mb-3" />
                <p>{d.noMessages}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {conversationSummaries.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => openThread(item)}
                    className={`w-full text-left rounded-xl border p-4 transition ${item.unreadCount > 0
                      ? "border-amber-300 bg-amber-50/70 hover:border-amber-400"
                      : "border-[var(--border)] bg-[var(--bg-card)] hover:border-amber-300 hover:shadow-sm"}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-bold text-sm truncate">{item.listingTitle}</p>
                      <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={item.latestCreatedAt} /></span>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-3">
                      <p className="text-xs text-[var(--text-secondary)] truncate">{d.contact}: {item.counterpartEmail}</p>
                    </div>
                    <p className="text-sm mt-2 text-[var(--text-primary)] whitespace-pre-wrap">
                      {item.latestMessagePreview || "(No message content)"}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-amber-700">{d.clickToRead}</p>
                      {item.unreadCount > 0 ? (
                        <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-bold text-white">
                          {item.unreadCount}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-emerald-700">{d.read}</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="favorites">
            {favoritesLoading ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
              </div>
            ) : favoriteListings.length === 0 ? (
              <div className="text-center py-16 text-[var(--text-secondary)]">
                <Star className="w-12 h-12 mx-auto opacity-30 mb-3" />
                <p>{d.noFavorites}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {favoriteListings.map((item: any) => {
                  const details = item.details || {};
                  const category = item.category || "other";
                  const image =
                    details.images?.[0] ||
                    DEFAULT_LISTING_IMAGE_BY_CATEGORY[category] ||
                    DEFAULT_LISTING_IMAGE_BY_CATEGORY.other;
                  const price = details.price
                    ? `$${Number(details.price).toLocaleString()}`
                    : item.price
                      ? `$${Number(item.price).toLocaleString()}`
                      : "N/A";

                  return (
                    <div
                      key={item.id}
                      className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-3 sm:p-4 flex items-center gap-3 sm:gap-4"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={image} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={createPageUrl(`ListingDetail?type=${category}&id=${item.id}`)}
                          className="font-bold text-sm truncate block hover:text-amber-600"
                        >
                          {item.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1 text-xs text-[var(--text-secondary)]">
                          {details.city && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {details.city}
                            </span>
                          )}
                          <span><RelativeTime date={item.created_at} /></span>
                        </div>
                        <div className="text-sm font-bold text-amber-600 mt-1 sm:hidden">{price}</div>
                      </div>
                      <div className="hidden sm:block text-sm font-bold text-amber-600 flex-shrink-0">{price}</div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => toggleFavorite(item.id, category)}
                        className="flex-shrink-0 px-2 sm:px-3"
                      >
                        <Heart className="w-4 h-4 sm:mr-2 fill-red-500 text-red-500" />
                        <span className="hidden sm:inline">{d.remove}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>

        <aside className="lg:sticky lg:top-24 space-y-4">
          <WeatherWidget />
        </aside>
      </div>

      {/* ── Delete confirmation dialog ─────────────────────────────── */}
      <Dialog open={deleteTargetId !== null} onOpenChange={(open) => !open && setDeleteTargetId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <Trash2 className="h-6 w-6 text-red-600" />
            </div>
            <DialogTitle className="text-center text-lg font-bold text-[var(--text-primary)]">
              {d.deleteConfirm}
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-[var(--text-secondary)]">
              {d.delete} — {myAds.find((a: any) => a.id === deleteTargetId)?.title}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTargetId(null)}
              className="w-full sm:w-auto"
            >
              {d.deleteCancel}
            </Button>
            <Button
              type="button"
              onClick={confirmDelete}
              className="w-full sm:w-auto bg-red-600 text-white hover:bg-red-700"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              {d.delete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!threadTarget} onOpenChange={(open) => !open && setThreadTarget(null)}>
        <DialogContent className="max-w-[95vw] sm:max-w-2xl sm:max-h-[90vh] max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle>{threadTarget?.listingTitle || d.messages}</DialogTitle>
            <DialogDescription>{d.threadDesc}</DialogDescription>
            <div className="mt-1 flex items-center gap-2 text-xs">
              <span
                className={`h-2 w-2 rounded-full ${counterpartOnline ? "bg-emerald-500" : "bg-slate-400"}`}
                aria-hidden="true"
              />
              <span className="text-[var(--text-secondary)]">
                {counterpartOnline ? d.chatOpen : d.chatClosed}
              </span>
              {/* <span className="text-[10px] uppercase tracking-wide text-[var(--text-secondary)]/70">
                {threadConnectionStatus === "connected"
                  ? "Realtime ansluten"
                  : threadConnectionStatus === "error"
                    ? "Realtime frånkopplad"
                    : "Realtime ansluter"}
              </span> */}
            </div>
          </DialogHeader>

          <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1">
            {threadMessages.length === 0 ? (
              <div className="text-sm text-[var(--text-secondary)]">{d.noMessagesThread}</div>
            ) : (
              threadMessages.map((item: any) => {
                const isMine = item.sender_email && userEmail && item.sender_email.toLowerCase() === userEmail.toLowerCase();
                return (
                  <div
                    key={item.id}
                    className={`max-w-[85%] rounded-2xl border px-4 py-3 ${isMine ? "ml-auto border-amber-200 bg-amber-50" : "border-[var(--border)] bg-[var(--bg-card)]"}`}
                  >
                    <p className="text-xs font-semibold text-[var(--text-secondary)] mb-1">
                      {isMine ? d.you : item.sender_email || d.counterpart}
                    </p>
                    <p className="text-sm whitespace-pre-wrap text-[var(--text-primary)]">
                      {item.message_preview || d.noContent}
                    </p>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="space-y-3 border-t border-[var(--border)] pt-4">
            <Textarea
              placeholder={d.writeReply}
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
              {d.sendReply}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
