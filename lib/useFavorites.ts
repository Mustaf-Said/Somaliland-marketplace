"use client";

import { useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/api/supabaseClient";
import { toast } from "sonner";

export type FavoriteRow = {
  id: number;
  listing_id: number;
  listing_type: string | null;
  created_at: string;
};

const FAVORITES_QUERY_KEY = (userId: string | null) => ["favorites", userId] as const;
const FAVORITES_LISTINGS_QUERY_KEY = (userId: string | null) =>
  ["favorites-listings", userId] as const;

/**
 * Hook that exposes the current user's favorite announcements and a toggle
 * function. Handles fetching via React Query so the dashboard and listing
 * cards stay in sync without prop drilling.
 */
export function useFavorites() {
  const queryClient = useQueryClient();

  const { data: authUser } = useQuery({
    queryKey: ["dashboard-user"],
    queryFn: async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;
      return data.user || null;
    },
  });

  const userId = authUser?.id || null;

  const { data: favorites = [], isLoading } = useQuery<FavoriteRow[]>({
    queryKey: FAVORITES_QUERY_KEY(userId),
    enabled: !!userId,
    queryFn: async () => {
      const client = supabase as any;
      const { data, error } = await client
        .from("favorites")
        .select("id, listing_id, listing_type, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data || []) as FavoriteRow[];
    },
  });

  const favoriteIds = useMemo(() => {
    const set = new Set<number>();
    for (const row of favorites) {
      if (typeof row.listing_id === "number") {
        set.add(row.listing_id);
      }
    }
    return set;
  }, [favorites]);

  const isFavorite = useCallback(
    (listingId: number | string) => {
      const numeric = Number(listingId);
      if (!Number.isFinite(numeric)) return false;
      return favoriteIds.has(numeric);
    },
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (listingId: number | string, listingType?: string | null) => {
      if (!userId) {
        toast.error("Log in to save favorites.");
        return;
      }

      const numericId = Number(listingId);
      if (!Number.isFinite(numericId)) {
        return;
      }

      const currentlyFavorite = favoriteIds.has(numericId);

      // Optimistic update
      const previous = queryClient.getQueryData<FavoriteRow[]>(
        FAVORITES_QUERY_KEY(userId)
      );
      queryClient.setQueryData<FavoriteRow[]>(
        FAVORITES_QUERY_KEY(userId),
        (current) => {
          const existing = current || [];
          if (currentlyFavorite) {
            return existing.filter((row) => row.listing_id !== numericId);
          }
          return [
            {
              id: -Date.now(),
              listing_id: numericId,
              listing_type: listingType || null,
              created_at: new Date().toISOString(),
            },
            ...existing,
          ];
        }
      );

      try {
        const client = supabase as any;
        if (currentlyFavorite) {
          const { error } = await client
            .from("favorites")
            .delete()
            .eq("user_id", userId)
            .eq("listing_id", numericId);
          if (error) throw error;
        } else {
          const { error } = await client.from("favorites").insert({
            user_id: userId,
            listing_id: numericId,
            listing_type: listingType || null,
          });
          if (error) throw error;
        }

        queryClient.invalidateQueries({ queryKey: FAVORITES_QUERY_KEY(userId) });
        queryClient.invalidateQueries({
          queryKey: FAVORITES_LISTINGS_QUERY_KEY(userId),
        });
      } catch (err: any) {
        queryClient.setQueryData<FavoriteRow[]>(
          FAVORITES_QUERY_KEY(userId),
          previous || []
        );
        toast.error(err?.message || "Kunde inte uppdatera favorit.");
      }
    },
    [favoriteIds, queryClient, userId]
  );

  return {
    userId,
    favorites,
    favoriteIds,
    favoritesCount: favorites.length,
    isFavorite,
    toggleFavorite,
    isLoading,
  };
}

/**
 * Fetch the full announcement rows for the user's favorites. Used by the
 * dashboard to render the "Favorites" tab.
 */
export function useFavoriteListings() {
  const { userId, favorites } = useFavorites();
  const favoriteListingIds = useMemo(
    () => favorites.map((row) => row.listing_id).filter((id) => Number.isFinite(id)),
    [favorites]
  );

  return useQuery({
    queryKey: [...FAVORITES_LISTINGS_QUERY_KEY(userId), favoriteListingIds.join(",")],
    enabled: !!userId,
    queryFn: async () => {
      if (favoriteListingIds.length === 0) {
        return [];
      }

      const { data, error } = await supabase
        .from("announcements")
        .select("id, title, listing_type, details, city, price, status, category, created_at")
        .in("id", favoriteListingIds);

      if (error) throw error;
      return data || [];
    },
  });
}
