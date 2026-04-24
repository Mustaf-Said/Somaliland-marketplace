"use client";

import ListingCard from "@/components/marketplace/ListingCard";
import { useFavorites } from "@/lib/useFavorites";

type FavoritableListingCardProps = {
  listing: any;
  type: string;
  index: number;
};

/**
 * Client-side wrapper around ListingCard that wires up the favorite toggle
 * so the heart icon shows filled state and clicking it stores the favorite
 * for the authenticated user.
 */
export default function FavoritableListingCard({
  listing,
  type,
  index,
}: FavoritableListingCardProps) {
  const { isFavorite, toggleFavorite, userId } = useFavorites();

  // Only show the heart button when a user is logged in. Guests can still
  // browse but can't save favorites.
  if (!userId) {
    return <ListingCard listing={listing} type={type} index={index} />;
  }

  return (
    <ListingCard
      listing={listing}
      type={type}
      index={index}
      isFavorite={isFavorite(listing.id)}
      onToggleFavorite={(listingId) => toggleFavorite(listingId, type)}
    />
  );
}
