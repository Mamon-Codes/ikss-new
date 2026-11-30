import { Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ReviewCardProps {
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
  showStatus?: boolean;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  onClick?: () => void;
}

export function ReviewCard({
  review,
  showStatus = false,
  status,
  onClick,
}: ReviewCardProps) {
  const reviewerName = review.profile?.full_name || 'Anonymous Member';
  const avatarUrl = review.profile?.avatar_url || '';
  const initials = reviewerName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <Card
      className="border-border bg-surface flex h-full flex-col shadow-sm transition-shadow hover:shadow-md cursor-pointer group"
      onClick={onClick}
    >
      <CardContent className="flex flex-1 flex-col p-6 min-h-[320px]">
        {/* Rating stars */}
        {review.rating && (
          <div className="mb-3 flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < review.rating! ? 'fill-accent text-accent' : 'text-border'
                }`}
              />
            ))}
          </div>
        )}

        {/* Review text - truncated to uniform height */}
        <p className="text-foreground-muted line-clamp-6 text-sm leading-relaxed mb-4">
          &ldquo;{review.review_text}&rdquo;
        </p>

        {/* Read more hint */}
        <span className="text-primary text-xs font-medium mb-6 mt-auto">
          Click to read full story →
        </span>

        {/* Reviewer info */}
        <div className="border-border flex items-center gap-3 border-t pt-4">
          <Avatar className="h-9 w-9">
            <AvatarImage src={avatarUrl} alt={reviewerName} />
            <AvatarFallback className="bg-primary-muted text-primary text-xs font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-foreground truncate text-sm font-semibold">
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
          {showStatus && status && <StatusBadge status={status} />}
        </div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({
  status,
}: {
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
}) {
  const config = {
    PENDING: {
      label: 'Pending',
      className: 'bg-yellow-100 text-yellow-800',
    },
    APPROVED: {
      label: 'Approved',
      className: 'bg-green-100 text-green-800',
    },
    REJECTED: {
      label: 'Rejected',
      className: 'bg-red-100 text-red-800',
    },
  };

  return (
    <span className={`text-xs font-medium px-2 py-1 rounded-full ${config[status].className}`}>
      {config[status].label}
    </span>
  );
}
