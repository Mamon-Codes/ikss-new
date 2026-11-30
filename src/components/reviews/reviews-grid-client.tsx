'use client';

import { useState } from 'react';
import { ReviewCard } from '@/components/reviews/review-card';
import { ReviewModal } from '@/components/reviews/review-modal';
import { ReviewFormModal } from '@/components/reviews/review-form-modal';
import { getUser } from '@/lib/auth';
import Link from 'next/link';

interface ReviewsGridClientProps {
  reviews: Array<{
    id: string;
    rating: number | null;
    review_text: string;
    created_at: string;
    profile?: {
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  }>;
  user: Awaited<ReturnType<typeof getUser>>;
}

export function ReviewsGridClient({ reviews, user }: ReviewsGridClientProps) {
  const [selectedReview, setSelectedReview] = useState<
    | {
        id: string;
        rating: number | null;
        review_text: string;
        created_at: string;
        profile?: {
          full_name: string | null;
          avatar_url: string | null;
        } | null;
      }
    | null
  >(null);

  if (reviews.length === 0) {
    return (
      <div className="border-border bg-surface rounded-2xl border px-8 py-16 text-center">
        <div className="text-border mx-auto mb-4 h-12 w-12" />
        <h2 className="text-foreground text-lg font-semibold">
          No reviews yet
        </h2>
        <p className="text-foreground-muted mt-2 text-sm">
          Be the first to share your experience with IKSS.
        </p>
        <div className="mt-6">
          {user ? (
            <ReviewFormModal triggerLabel="Write a Review" />
          ) : (
            <Link
              href="/login?next=/reviews"
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-block rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Sign in to Review
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <ReviewCard
            key={review.id}
            review={review}
            onClick={() => setSelectedReview(review)}
          />
        ))}
      </div>

      {selectedReview && (
        <ReviewModal
          key={`review-modal-${selectedReview.id}`}
          review={selectedReview}
        />
      )}
    </>
  );
}
