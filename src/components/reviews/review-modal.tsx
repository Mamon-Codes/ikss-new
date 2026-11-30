'use client';

import { useState, useEffect } from 'react';
import { Star } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ReviewModalProps {
  review: {
    id: string;
    rating: number | null;
    review_text: string;
    created_at: string;
    profile?: {
      full_name: string | null;
      avatar_url: string | null;
    } | null;
  };
}

export function ReviewModal({ review }: ReviewModalProps) {
  const [open, setOpen] = useState(false);
  const reviewerName = review.profile?.full_name || 'Anonymous Member';
  const avatarUrl = review.profile?.avatar_url || '';
  const initials = reviewerName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  // Auto-open the modal when it mounts with a review
  useEffect(() => {
    setOpen(true);
  }, []);

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader>
          <DialogTitle>Member Experience</DialogTitle>
          <DialogDescription>
            Read the full story from {reviewerName}.
          </DialogDescription>
        </DialogHeader>

        {/* Rating stars */}
        {review.rating && (
          <div className="mb-4 flex gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-5 w-5 ${
                  i < review.rating! ? 'fill-accent text-accent' : 'text-border'
                }`}
              />
            ))}
          </div>
        )}

        {/* Review text */}
        <div className="mb-6">
          <p className="text-foreground-muted text-base leading-relaxed italic break-all overflow-hidden max-w-full">
            &ldquo;{review.review_text}&rdquo;
          </p>
        </div>

        {/* Reviewer info */}
        <div className="border-border border-t pt-6 flex items-center gap-4">
          <Avatar className="h-10 w-10">
            <AvatarImage src={avatarUrl} alt={reviewerName} />
            <AvatarFallback className="bg-primary-muted text-primary text-sm font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-foreground font-semibold">
              {reviewerName}
            </p>
            <p className="text-foreground-muted text-xs">
              {new Date(review.created_at).toLocaleDateString('en-BD', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
