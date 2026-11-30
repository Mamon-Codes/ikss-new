'use client';

import { useState } from 'react';
import { ReviewCard } from '@/components/reviews/review-card';
import { ReviewModal } from '@/components/reviews/review-modal';
import { MobileCarousel } from '@/components/common/mobile-carousel';
import { MotionDiv } from '@/components/home/motion-div';
import { staggerItem } from '@/lib/motion';

interface TestimonialsCarouselProps {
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
}

export function TestimonialsCarousel({ reviews }: TestimonialsCarouselProps) {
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
    return null;
  }

  return (
    <>
      <MobileCarousel showArrows>
        {reviews.map((review) => (
          <div
            key={review.id}
            className="w-full flex-shrink-0 sm:w-[320px]"
          >
            <MotionDiv
              initial="hidden"
              animate="visible"
              variants={staggerItem}
              className=""
            >
              <ReviewCard
                review={review}
                onClick={() => setSelectedReview(review)}
              />
            </MotionDiv>
          </div>
        ))}
      </MobileCarousel>

      {selectedReview && (
        <ReviewModal key={`review-modal-${selectedReview.id}`} review={selectedReview} />
      )}
    </>
  );
}
