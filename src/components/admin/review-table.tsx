'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X, Trash2, Search, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { adminModerateReview, adminDeleteReview } from '@/actions/reviews';
import type { Review } from '@/types';

interface ReviewWithProfile extends Review {
  profile: {
    id: string;
    full_name: string | null;
    email: string;
    avatar_url: string | null;
  } | null;
}

interface ReviewTableProps {
  reviews: ReviewWithProfile[];
  currentStatus: string;
  currentSearch: string;
}

const STATUS_FILTERS = ['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const;

const statusBadge: Record<
  'PENDING' | 'APPROVED' | 'REJECTED',
  { label: string; className: string }
> = {
  PENDING: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
};

export function ReviewTable({
  reviews,
  currentStatus,
  currentSearch,
}: ReviewTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [selectedReview, setSelectedReview] =
    useState<ReviewWithProfile | null>(null);
  const [moderationNote, setModerationNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function applyFilter(status: string) {
    router.push(
      `/admin/reviews?status=${status}&search=${encodeURIComponent(search || '')}`
    );
  }

  function applySearch() {
    router.push(
      `/admin/reviews?status=${currentStatus}&search=${encodeURIComponent(search || '')}`
    );
  }

  async function handleApprove(reviewId: string) {
    setIsProcessing(true);
    const result = await adminModerateReview(
      reviewId,
      'APPROVED',
      moderationNote || undefined
    );
    setIsProcessing(false);

    if (result.success) {
      setSelectedReview(null);
      setModerationNote('');
      router.refresh();
    }
  }

  async function handleReject(reviewId: string) {
    setIsProcessing(true);
    const result = await adminModerateReview(
      reviewId,
      'REJECTED',
      moderationNote || undefined
    );
    setIsProcessing(false);

    if (result.success) {
      setSelectedReview(null);
      setModerationNote('');
      router.refresh();
    }
  }

  async function handleDelete(reviewId: string) {
    setIsProcessing(true);
    const result = await adminDeleteReview(reviewId);
    setIsProcessing(false);

    if (result.success) {
      setDeleteConfirm(null);
      router.refresh();
    }
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => applyFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStatus === status
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status === 'ALL'
                ? 'All'
                : (statusBadge[status as keyof typeof statusBadge]?.label ??
                  status)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reviews..."
              className="w-56 pl-8"
              onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            />
          </div>
          <Button variant="outline" onClick={applySearch} type="button">
            Search
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Reviewer</TableHead>
              <TableHead className="max-w-xs">Review</TableHead>
              <TableHead>Rating</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-gray-400"
                >
                  No reviews found.
                </TableCell>
              </TableRow>
            ) : (
              reviews.map((review) => {
                const badge =
                  statusBadge[review.status as keyof typeof statusBadge] ??
                  statusBadge.PENDING;

                return (
                  <TableRow key={review.id} className="hover:bg-gray-50/50">
                    <TableCell>
                      <div className="font-medium text-gray-800">
                        {review.profile?.full_name || 'Unknown'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {review.profile?.email || ''}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <p className="truncate text-sm text-gray-600">
                        {review.review_text}
                      </p>
                    </TableCell>
                    <TableCell>
                      {review.rating ? (
                        <span className="text-sm font-medium text-gray-700">
                          {review.rating}/5
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={`border-0 ${badge.className}`}>
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">
                      {new Date(review.created_at).toLocaleDateString('en-BD', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedReview(review)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        {review.status !== 'APPROVED' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(review.id)}
                            className="text-green-600 hover:text-green-700"
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        )}
                        {review.status !== 'REJECTED' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedReview(review)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteConfirm(review.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Review detail / moderate dialog */}
      <Dialog
        open={!!selectedReview}
        onOpenChange={() => setSelectedReview(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Review Details</DialogTitle>
            <DialogDescription>
              Review by {selectedReview?.profile?.full_name || 'Unknown'}
            </DialogDescription>
          </DialogHeader>

          {selectedReview && (
            <div className="space-y-4">
              {selectedReview.rating && (
                <div>
                  <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Rating
                  </p>
                  <p className="text-sm font-medium text-gray-800">
                    {selectedReview.rating}/5
                  </p>
                </div>
              )}

              <div>
                <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Review
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  {selectedReview.review_text}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Moderation Note (optional)
                </p>
                <Input
                  value={moderationNote}
                  onChange={(e) => setModerationNote(e.target.value)}
                  placeholder="Add a note..."
                  className="mt-1"
                />
              </div>

              {selectedReview.moderation_note && (
                <div>
                  <p className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Previous Moderation Note
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {selectedReview.moderation_note}
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setSelectedReview(null)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            {selectedReview?.status !== 'REJECTED' && (
              <Button
                variant="destructive"
                onClick={() =>
                  selectedReview && handleReject(selectedReview.id)
                }
                disabled={isProcessing}
              >
                Reject
              </Button>
            )}
            {selectedReview?.status !== 'APPROVED' && (
              <Button
                onClick={() =>
                  selectedReview && handleApprove(selectedReview.id)
                }
                disabled={isProcessing}
                className="bg-green-600 hover:bg-green-700"
              >
                Approve
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteConfirm}
        onOpenChange={() => setDeleteConfirm(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Review</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this review? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteConfirm(null)}
              disabled={isProcessing}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
              disabled={isProcessing}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
