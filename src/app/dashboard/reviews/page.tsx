import Link from 'next/link';
import { getMyReviews } from '@/actions/reviews';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ReviewFormModal } from '@/components/reviews/review-form-modal';
import {
  MessageSquare,
  CheckCircle,
  Clock,
  XCircle,
  ArrowRight,
  Plus,
} from 'lucide-react';

export default async function DashboardReviewsPage() {
  const { data: reviews } = await getMyReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Reviews</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage your submitted reviews and write new ones.
        </p>
      </div>

      {/* Write new review */}
      <div className="flex justify-center sm:justify-start">
        <ReviewFormModal triggerLabel="Write a Review" />
      </div>

      {/* Existing reviews */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your Reviews</h2>

        {reviews && reviews.length > 0 ? (
          <div className="space-y-3">
            {reviews.map((review) => (
              <Card key={review.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {review.status === 'APPROVED' && (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      )}
                      {review.status === 'PENDING' && (
                        <Clock className="h-4 w-4 text-yellow-600" />
                      )}
                      {review.status === 'REJECTED' && (
                        <XCircle className="h-4 w-4 text-red-600" />
                      )}
                      <Badge
                        className={
                          review.status === 'APPROVED'
                            ? 'bg-green-100 text-green-800'
                            : review.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }
                      >
                        {review.status === 'APPROVED'
                          ? 'Approved'
                          : review.status === 'REJECTED'
                            ? 'Rejected'
                            : 'Pending'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {review.rating && (
                        <span className="text-sm text-gray-500">
                          {review.rating}/5
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(review.created_at).toLocaleDateString(
                          'en-BD',
                          {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          }
                        )}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-700">{review.review_text}</p>
                  {review.moderation_note && (
                    <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                      <p className="mb-1 text-xs font-semibold text-gray-500">
                        Admin Note
                      </p>
                      <p className="text-xs text-gray-600">
                        {review.moderation_note}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="py-8 text-center">
              <MessageSquare className="text-border mx-auto mb-3 h-10 w-10" />
              <p className="text-muted-foreground text-sm">
                You haven&apos;t submitted any reviews yet.
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                Use the form above to share your experience.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="text-center">
        <Link
          href="/reviews"
          className="text-primary inline-flex items-center gap-1 text-sm font-semibold hover:underline"
        >
          View all public reviews <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
