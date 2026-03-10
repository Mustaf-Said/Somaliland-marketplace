"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import moment from "moment";
import { supabase } from "@/api/supabaseClient";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  CheckCircle,
  Loader2,
  MessageSquare,
  Shield,
  Trash2,
  Upload,
  XCircle
} from "lucide-react";

const CATEGORY_OPTIONS = [
  "local",
  "world",
  "football",
  "politics",
  "economy",
  "society",
  "culture",
  "sports",
  "technology",
  "other"
];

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
  const queryClient = useQueryClient();
  const [publishing, setPublishing] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [headline, setHeadline] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("local");
  const [imageUrl, setImageUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [articlesCount, pendingCount, usersCount, totalAdsCount] = await Promise.all([
        supabase.from("articles").select("id", { count: "exact", head: true }),
        supabase.from("announcements").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("announcements").select("id", { count: "exact", head: true })
      ]);

      return {
        publishedNews: articlesCount.count || 0,
        pendingAds: pendingCount.count || 0,
        users: usersCount.count || 0,
        totalAds: totalAdsCount.count || 0
      };
    }
  });

  const { data: localNews = [], isLoading: loadingNews } = useQuery({
    queryKey: ["admin-news"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("id, title, category, published_at, created_at")
        .order("created_at", { ascending: false })
        .limit(15);

      if (error) throw error;
      return data || [];
    },
    initialData: []
  });

  const { data: pendingAds = [], isLoading: loadingAds } = useQuery({
    queryKey: ["admin-pending-ads"],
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

  const { data: pendingOpinions = [], isLoading: loadingOpinions } = useQuery({
    queryKey: ["admin-pending-opinions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("articles")
        .select("id, title, source, image_url, created_at")
        .eq("category", "opinion_pending")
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
    queryFn: async () => {
      if (pendingUserIds.length === 0) {
        return [];
      }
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;

      if (!accessToken) {
        toast.error("Session expired. Please sign in again.");
        return;
      }

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload-image", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`
        },
        body: formData
      });

      const result = await response.json();

      if (!response.ok || !result?.url) {
        console.error(result);
        toast.error(`Image upload failed. ${result?.error || "Please try again."}`);
        return;
      }

      setImageUrl(result.url);
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const publishNews = async () => {
    const hasHeadline = headline.trim().length > 0;
    const hasSummary = summary.trim().length > 0;
    const hasImage = imageUrl.trim().length > 0;
    const hasContent = content.trim().length > 0;
    const hasVideo = videoUrl.trim().length > 0;

    if (category === "local") {
      if (!hasHeadline || !hasSummary) {
        toast.error("Headline and Summary are required.");
        return;
      }
      if (!hasVideo && (!hasImage || !hasContent)) {
        toast.error("Image and Content are required for text articles.");
        return;
      }
    } else {
      // General validation for other categories
      if (!hasHeadline || !hasContent) {
        toast.error("Headline and content are required.");
        return;
      }
    }

    setPublishing(true);
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id || null;
    const safeImageUrl = imageUrl.startsWith("blob:") ? "" : imageUrl.trim();
    const summaryBlock = `<p>${summary.trim()}</p>\n\n`;
    const composedContent = `${summaryBlock}${content.trim()}`.trim();

    const { error } = await supabase.from("articles").insert({
      title: headline.trim(),
      content: composedContent,
      image_url: safeImageUrl || null,
      video_url: videoUrl.trim() || null,
      category,
      author_id: userId,
      published_at: new Date().toISOString()
    });

    if (error) {
      console.error(error);
      toast.error("Failed to publish news. Check your permissions.");
      setPublishing(false);
      return;
    }

    toast.success("News published successfully!");
    setHeadline("");
    setSummary("");
    setContent("");
    setImageUrl("");
    setVideoUrl("");
    setPublishing(false);
    queryClient.invalidateQueries({ queryKey: ["admin-news"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const deleteNews = async (id: number) => {
    const { error } = await supabase.from("articles").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete article.");
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["admin-news"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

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

  const updateOpinionStatus = async (id: number, status: "approved" | "rejected") => {
    if (status === "approved") {
      const { error } = await supabase
        .from("articles")
        .update({ category: "opinion", published_at: new Date().toISOString() })
        .eq("id", id)
        .eq("category", "opinion_pending");

      if (error) {
        toast.error("Failed to approve opinion.");
        return;
      }
    } else {
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", id)
        .eq("category", "opinion_pending");

      if (error) {
        toast.error("Failed to reject opinion.");
        return;
      }
    }

    queryClient.invalidateQueries({ queryKey: ["admin-pending-opinions"] });
    queryClient.invalidateQueries({ queryKey: ["admin-news"] });
    queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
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
          { label: "Published News", value: stats?.publishedNews ?? 0 },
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

      <Tabs defaultValue="publish" className="space-y-6">
        <TabsList className="bg-[var(--bg-secondary)]">
          <TabsTrigger value="publish">Publish News</TabsTrigger>
          <TabsTrigger value="manage">Manage News</TabsTrigger>
          <TabsTrigger value="ads">Approve Ads</TabsTrigger>
          <TabsTrigger value="opinions">Approve Opinions</TabsTrigger>
          <TabsTrigger value="comments">Approve Comments</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="publish">
          <Card className="border border-[var(--border)]">
            <CardContent className="space-y-4">
              <div>
                <Label>Headline *</Label>
                <Input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Enter headline..." />
              </div>
              <div>
                <Label>Summary *</Label>
                <Input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Short summary..." />
              </div>
              <div>
                <Label>Content (Required for text articles)</Label>
                <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={8} placeholder="Full article content..." />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Category</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORY_OPTIONS.map((item) => (
                        <SelectItem key={item} value={item} className="capitalize">{item}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Image (Required for text articles)</Label>
                  <div className="flex gap-2">
                    <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL or upload..." className="flex-1" />
                    <label className="cursor-pointer">
                      <Button variant="outline" asChild disabled={uploadingImage}>
                        <span><Upload className="w-4 h-4" /></span>
                      </Button>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  </div>
                  {imageUrl && (
                    <img src={imageUrl} alt="" className="mt-2 w-32 h-20 object-cover rounded-lg" />
                  )}
                </div>
                <div>
                  <Label>YouTube Video URL (optional)</Label>
                  <Input value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} placeholder="https://youtube.com/watch?v=..." />
                </div>
              </div>
              <Button onClick={publishNews} disabled={publishing} className="bg-amber-500 hover:bg-amber-600 text-white">
                {publishing && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Publish Now
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage">
          {loadingNews ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          ) : (
            <div className="space-y-3">
              {localNews.map((item: any) => (
                <div key={item.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm truncate">{item.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-green-100 text-green-800 border-0 text-[10px]">published</Badge>
                      <span className="text-xs text-[var(--text-secondary)]"><RelativeTime date={item.created_at} /></span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => deleteNews(item.id)} className="text-red-500">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {localNews.length === 0 && (
                <div className="text-center py-10 text-[var(--text-secondary)]">No news yet.</div>
              )}
            </div>
          )}
        </TabsContent>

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

        <TabsContent value="opinions">
          {loadingOpinions ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-[var(--text-secondary)]" />
            </div>
          ) : pendingOpinions.length === 0 ? (
            <div className="text-center py-16 text-[var(--text-secondary)]">
              <MessageSquare className="w-12 h-12 mx-auto opacity-30 mb-3" />
              <p>No pending opinions to review</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingOpinions.map((item: any) => (
                <div key={item.id} className="bg-[var(--bg-card)] rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 border border-[var(--border)]">
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120"}
                      alt={item.source || "Author"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm truncate">{item.title}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      by {item.source || "Anonymous"} • <RelativeTime date={item.created_at} />
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => updateOpinionStatus(item.id, "approved")}>
                      <CheckCircle className="w-4 h-4 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="text-red-600" onClick={() => updateOpinionStatus(item.id, "rejected")}>
                      <XCircle className="w-4 h-4 mr-1" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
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
