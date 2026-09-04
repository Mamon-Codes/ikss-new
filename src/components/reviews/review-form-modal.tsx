'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Star, Send, Loader2, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { submitReview } from '@/actions/reviews';

interface ReviewFormModalProps {
  triggerLabel?: string;
  triggerClassName?: string;
}

export function ReviewFormModal({
  triggerLabel = 'Share your experience',
  triggerClassName,
}: ReviewFormModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewText, setReviewText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function resetForm() {
    setRating(null);
    setHoverRating(null);
    setReviewText('');
    setError(null);
    setSuccess(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!reviewText.trim() || reviewText.trim().length < 20) {
      setError('Review must be at least 20 characters.');
      return;
    }

    setIsSubmitting(true);

    const result = await submitReview({
      rating,
      review_text: reviewText.trim(),
    });

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Failed to submit review.');
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      setOpen(false);
      resetForm();
      router.refresh();
    }, 1800);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) resetForm();
      }}
    >
      <DialogTrigger asChild>
        <Button className={triggerClassName}>
          <MessageSquare className="mr-2 h-4 w-4" />
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Share Your Experience</DialogTitle>
          <DialogDescription>
            Tell us about your journey with IKSS. Your review will be visible
            after admin approval.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="py-8 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Send className="h-5 w-5 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-green-800">
              Review Submitted!
            </h3>
            <p className="mt-1 text-sm text-green-700">
              Your review is pending moderation.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Star rating */}
            <div>
              <label className="text-foreground mb-2 block text-sm font-medium">
                Rating (optional)
              </label>
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => {
                  const starValue = i + 1;
                  const isFilled =
                    hoverRating !== null
                      ? starValue <= hoverRating
                      : rating !== null && starValue <= rating;

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() =>
                        setRating(rating === starValue ? null : starValue)
                      }
                      onMouseEnter={() => setHoverRating(starValue)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star
                        className={`h-7 w-7 ${
                          isFilled
                            ? 'fill-accent text-accent'
                            : 'text-border hover:text-accent/50'
                        }`}
                      />
                    </button>
                  );
                })}
                {rating && (
                  <button
                    type="button"
                    onClick={() => setRating(null)}
                    className="text-foreground-muted ml-2 text-xs hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Review text */}
            <div>
              <label
                htmlFor="modal_review_text"
                className="text-foreground mb-2 block text-sm font-medium"
              >
                Your Review
              </label>
              <Textarea
                id="modal_review_text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with IKSS — what did you learn, how did it impact you, what would you tell other students?"
                rows={5}
                className="resize-none"
              />
              <p className="text-foreground-muted mt-1 text-xs">
                {reviewText.length}/2000 characters (minimum 20)
              </p>
            </div>

            {/* Error message */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={isSubmitting || reviewText.trim().length < 20}
              className="w-full"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Review
                </>
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
