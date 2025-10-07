export const formatRating = (rating: number | null) =>
  rating === null ? "N/A" : rating.toFixed(1);
