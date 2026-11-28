import { Review } from '../models/party.model';

export interface RatingSummary {
  average: number;
  count: number;
  latestComment: string | null;
}

export function summarizeReviews(reviews: Review[]): RatingSummary {
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const withComment = reviews.find((review) => review.comment.trim().length > 0);
  return {
    average: reviews.length > 0 ? Math.round((total / reviews.length) * 10) / 10 : 0,
    count: reviews.length,
    latestComment: withComment?.comment ?? null,
  };
}