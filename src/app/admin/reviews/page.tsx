import { adminGetReviews } from '@/actions/reviews';
import { ReviewTable } from '@/components/admin/review-table';
import { MessageSquare } from 'lucide-react';

interface PageProps {
  searchParams: Promise<{ status?: string; search?: string }>;
}

export default async function AdminReviewsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentStatus = params.status || 'PENDING';
  const currentSearch = params.search || '';

  const { data: reviews, error } = await adminGetReviews({
    status: currentStatus,
    search: currentSearch,
  });

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-lg">
            <MessageSquare className="text-primary h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Review Moderation
            </h1>
            <p className="text-muted-foreground text-sm">
              Approve or reject member reviews before they appear publicly.
            </p>
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Review table */}
      <ReviewTable
        reviews={reviews || []}
        currentStatus={currentStatus}
        currentSearch={currentSearch}
      />
    </div>
  );
}
