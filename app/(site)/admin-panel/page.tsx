"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { supabase } from "@/api/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  CheckCircle,
  Loader2,
  MessageSquare,
  Shield,
  Trash2,
  XCircle
} from "lucide-react";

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

export default function AdminPanel() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: authUser, isLoading: authLoading } = useQuery({
    queryKey: ["admin-auth-user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) return null;
      return data.user;
    }
  });

  const { data: adminProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["admin-profile", authUser?.id],
    enabled: !!authUser?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authUser!.id)
        .single();
      if (error) return null;
      return data;
    }
  });

  const isAdmin = adminProfile?.role?.toLowerCase().trim() === "admin";
  const isCheckingAccess = authLoading || (!!authUser && profileLoading);

  useEffect(() => {
    if (!isCheckingAccess && !authUser) {
      router.replace("/auth");
    }
  }, [isCheckingAccess, authUser, router]);

  // All hooks must be called before any early returns (Rules of Hooks)
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    enabled: isAdmin,
    queryFn: async () => {
      const [articlesCount, pendingCount, usersCount, totalAdsCount] = await Promise.all([
        supabase.from("articles").select("id", { count: "exact", head: true }),
        supabase.from("announcements").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("announcements").select("id", { count: "exact", head: true })
      ]);

      return {
        /* publishedNews: articlesCount.count || 0, */
        pendingAds: pendingCount.count || 0,
        users: usersCount.count || 0,
        totalAds: totalAdsCount.count || 0
      };
    }
  });

  const { data: pendingAds = [], isLoading: loadingAds } = useQuery({
    queryKey: ["admin-pending-ads"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, category, listing_type, details, status, created_at, user_id")
        .eq("status", "pending")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  const { data: pendingComments = [], isLoading: loadingComments } = useQuery({
    queryKey: ["admin-pending-comments"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await (supabase
        .from("comments") as any)
        .select("id, content, created_at, status, user_id, article_id, profiles(full_name, email), articles!inner(id, title, category)")
        .eq("status", "pending")
        .eq("articles.category", "local")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  const pendingUserIds = useMemo(() => {
    const ids = new Set<string>();
    pendingAds.forEach((item: any) => {
      if (item.user_id) {
        ids.add(item.user_id);
      }
    });
    return Array.from(ids);
  }, [pendingAds]);

  const { data: pendingAuthors = [] } = useQuery({
    queryKey: ["admin-pending-authors", pendingUserIds.join(",")],
    enabled: isAdmin && pendingUserIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email")
        .in("id", pendingUserIds);

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  const authorMap = useMemo(() => {
    const map = new Map<string, { full_name: string | null; email: string | null }>();
    pendingAuthors.forEach((author: any) => {
      map.set(author.id, { full_name: author.full_name || null, email: author.email || null });
    });
    return map;
  }, [pendingAuthors]);

  const { data: users = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["admin-users"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, created_at")
        .order("created_at", { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  if (isCheckingAccess) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--text-secondary)]" />
      </div>
    );
  }

  if (!authUser || !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center">
          <Shield className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-2xl font-black text-[var(--text-primary)]">Access Denied</h2>
        <p className="text-[var(--text-secondary)] max-w-sm">You do not have permission to view this page.</p>
      </div>
    );
  }

  const updateAdStatus = async (id: number, status: "approved" | "rejected") => {
    const { error } = await supabase.from("announcements").update({ status }).eq("id", id);
    if (error) {
      toast.error("Failed to update ad status.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-pending-ads"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const deleteAd = async (id: number) => {
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete ad.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-pending-ads"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const updateCommentStatus = async (id: number, status: "approved" | "rejected") => {
    const { error } = await supabase.from("comments").update({ status }).eq("id", id);
    if (error) {
      toast.error("Failed to update comment status.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-pending-comments"] });
  };

  const deleteComment = async (id: number) => {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete comment.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-pending-comments"] });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-red-600 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/20">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)]">Admin Panel</h1>
          <p className="text-sm text-[var(--text-secondary)]">Manage your platform</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {[
          /* { label: "Published News", value: stats?.publishedNews ?? 0 }, */
          { label: "Pending Ads", value: stats?.pendingAds ?? 0 },
          { label: "Users", value: stats?.users ?? 0 },
          { label: "Total Ads", value: stats?.totalAds ?? 0 }
        ].map((stat) => (
          <Card key={stat.label} className="border border-[var(--border)]">
            <CardContent className="p-5">
              <p className="text-xs text-[var(--text-secondary)] uppercase tracking-wide">{stat.label}</p>
              <p className="text-2xl font-black text-[var(--text-primary)] mt-1">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="ads" className="space-y-6">
        <TabsList className="bg-[var(--bg-secondary)]">
          <TabsTrigger value="ads">Approve Ads</TabsTrigger>
          <TabsTrigger value="comments">Approve Comments</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="ads">
          {loadingAds ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          ) : pendingAds.length === 0 ? (
            <div className="text-center py-16 text-[var(--text-secondary)]">
              <CheckCircle className="w-12 h-12 mx-auto opacity-30 mb-3" />
              <p>No pending ads to review</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingAds.map((item: any) => {
                const details = item.details || {};
                const image = details.images?.[0] || "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?w=200";
                const city = details.city || details.location_details || "Unknown";
                const price = details.price ? `$${Number(details.price).toLocaleString()}` : "N/A";
                const author = authorMap.get(item.user_id || "");
                const byName = author?.full_name || author?.email || (item.user_id ? `${item.user_id.slice(0, 6)}...` : "Unknown");

                return (
                  <div key={item.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={image} alt="" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-amber-100 text-amber-800 border-0 text-[10px] uppercase">{item.category || "listing"}</Badge>
                        <h3 className="font-bold text-sm truncate">{item.title}</h3>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mt-1">{city} • {price} • by {byName}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => updateAdStatus(item.id, "approved")}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => updateAdStatus(item.id, "rejected")}>
                        <XCircle className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteAd(item.id)} className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="comments">
          {loadingComments ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          ) : pendingComments.length === 0 ? (
            <div className="text-center py-16 text-[var(--text-secondary)]">
              <MessageSquare className="w-12 h-12 mx-auto opacity-30 mb-3" />
              <p>No pending comments to review</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingComments.map((item: any) => {
                const writer = item.profiles?.full_name || item.profiles?.email || (item.user_id ? `${item.user_id.slice(0, 6)}...` : "Unknown");
                const articleTitle = item.articles?.title || "Unknown article";

                return (
                  <div key={item.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className="bg-amber-100 text-amber-800 border-0 text-[10px] uppercase">local</Badge>
                        <h3 className="font-bold text-sm truncate">{articleTitle}</h3>
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] mb-2">by {writer} • <RelativeTime date={item.created_at} /></p>
                      <p className="text-sm text-[var(--text-primary)] line-clamp-2">{item.content}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => updateCommentStatus(item.id, "approved")}>
                        <CheckCircle className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600" onClick={() => updateCommentStatus(item.id, "rejected")}>
                        <XCircle className="w-4 h-4 mr-1" /> Reject
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => deleteComment(item.id)} className="text-red-500">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="users">
          {loadingUsers ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          ) : (
            <div className="space-y-3">
              {users.map((user: any) => (
                <div key={user.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold">
                    {(user.full_name || user.email || "U")[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-sm">{user.full_name || user.email || "No name"}</p>
                    <p className="text-xs text-[var(--text-secondary)]">Role: {user.role || "member"}</p>
                  </div>
                  <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={user.created_at} /></span>
                </div>
              ))}
              {users.length === 0 && (
                <div className="text-center py-10 text-[var(--text-secondary)]">No users found.</div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
