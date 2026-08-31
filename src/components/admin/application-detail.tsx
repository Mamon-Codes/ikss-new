'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  adminVerifyPayment,
  adminRejectPayment,
  adminApproveApplication,
  adminRejectApplication,
} from '@/actions/membership';
import type { ApplicationStatus } from '@/types';

interface ApplicationDetailProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  application: any;
}

const statusBadge: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  SUBMITTED: { label: 'Submitted', className: 'bg-blue-100 text-blue-800' },
  PAYMENT_PENDING: {
    label: 'Payment Pending',
    className: 'bg-yellow-100 text-yellow-800',
  },
  PAYMENT_VERIFIED: {
    label: 'Payment Verified',
    className: 'bg-teal-100 text-teal-800',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    className: 'bg-purple-100 text-purple-800',
  },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Cancelled', className: 'bg-gray-100 text-gray-600' },
};

const methodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

export function AdminApplicationDetail({
  application,
}: ApplicationDetailProps) {
  const router = useRouter();
  const [rejectionReason, setRejectionReason] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const payment = Array.isArray(application.payment)
    ? application.payment[0]
    : application.payment;
  const status = application.status as ApplicationStatus;
  const badge = statusBadge[status] ?? statusBadge.SUBMITTED;
  const isApproved = status === 'APPROVED';
  const isRejected = status === 'REJECTED';

  function runAction(
    action: () => Promise<{ success: boolean; error?: string }>
  ) {
    setActionError(null);
    setSuccessMessage(null);
    startTransition(async () => {
      const result = await action();
      if (result.success) {
        setSuccessMessage('Action completed successfully.');
        setShowRejectDialog(false);
        router.refresh();
      } else {
        setActionError(result.error ?? 'Action failed');
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Back + status header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button asChild variant="ghost" size="sm" className="text-gray-500">
          <Link
            href="/admin/membership"
            className="inline-flex items-center gap-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to applications
          </Link>
        </Button>

        <div className="flex items-center gap-3">
          <Badge className={`border-0 ${badge.className}`}>{badge.label}</Badge>
          <span className="font-mono text-sm font-bold text-gray-600">
            {application.reference_id}
          </span>
        </div>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}
      {successMessage && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {successMessage}
        </div>
      )}

      {/* ── Applicant details ── */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Applicant Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['Full Name', application.full_name],
              ['Department', application.department],
              ['Registration No.', application.registration_number],
              ['Phone', application.phone],
              ['Email', application.email],
              ['Submitted', new Date(application.created_at).toLocaleString()],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  {label}
                </dt>
                <dd className="mt-0.5 text-sm text-gray-800">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* ── About you ── */}
      {(application.skills ||
        application.learning_interests ||
        application.why_join) && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Application Essay</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-gray-700">
            {application.why_join && (
              <div>
                <p className="mb-1 text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Why Join
                </p>
                <p>{application.why_join}</p>
              </div>
            )}
            {application.skills && (
              <div>
                <p className="mb-1 text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Skills
                </p>
                <p>{application.skills}</p>
              </div>
            )}
            {application.learning_interests && (
              <div>
                <p className="mb-1 text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Learning Interests
                </p>
                <p>{application.learning_interests}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Payment details ── */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            Payment Details
            {payment && (
              <Badge
                className={`border-0 ${
                  payment.status === 'VERIFIED'
                    ? 'bg-teal-100 text-teal-800'
                    : payment.status === 'REJECTED'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                }`}
              >
                {payment.status === 'VERIFIED'
                  ? 'Verified'
                  : payment.status === 'REJECTED'
                    ? 'Rejected'
                    : 'Pending'}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!payment ? (
            <p className="text-sm text-gray-400">No payment record found.</p>
          ) : (
            <dl className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ['Amount', `${payment.currency} ${payment.amount}`],
                [
                  'Method',
                  methodLabel[payment.payment_method] ?? payment.payment_method,
                ],
                ['Txn ID', payment.transaction_id ?? '—'],
                ['Sender Phone', payment.sender_phone ?? '—'],
                ['Received By', payment.cash_received_by ?? '—'],
                ['Status', payment.status],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-sm text-gray-800">
                    {value || '—'}
                  </dd>
                </div>
              ))}
              {payment.cash_note && (
                <div className="col-span-full">
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Cash Note
                  </dt>
                  <dd className="mt-0.5 text-sm text-gray-800">
                    {payment.cash_note}
                  </dd>
                </div>
              )}
              {payment.rejection_reason && (
                <div className="col-span-full">
                  <dt className="text-xs font-medium tracking-wide text-red-500 uppercase">
                    Rejection Reason
                  </dt>
                  <dd className="mt-0.5 text-sm text-red-700">
                    {payment.rejection_reason}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {/* Payment actions */}
          {payment && payment.status === 'PENDING' && (
            <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
              <Button
                className="gap-1 bg-teal-600 hover:bg-teal-700"
                disabled={isPending}
                onClick={() => runAction(() => adminVerifyPayment(payment.id))}
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <BadgeCheck className="h-4 w-4" />
                )}
                Verify Payment
              </Button>
              <Button
                variant="outline"
                className="gap-1 border-red-200 text-red-600 hover:bg-red-50"
                disabled={isPending}
                onClick={() => setShowRejectDialog(true)}
              >
                <XCircle className="h-4 w-4" />
                Reject Payment
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── Admin actions ── */}
      {(status === 'PAYMENT_PENDING' ||
        status === 'PAYMENT_VERIFIED' ||
        status === 'UNDER_REVIEW') && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldAlert className="h-4 w-4 text-gray-400" />
              Admin Review
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Application can only be approved after the payment is{' '}
              <strong>verified</strong>. Verify the payment first using the
              button in the Payment Details card above.
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="admin-note">Admin Note (optional)</Label>
                <Textarea
                  id="admin-note"
                  rows={2}
                  className="mt-1"
                  placeholder="Add an internal note or message for the applicant"
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  className="gap-1 bg-green-700 hover:bg-green-800"
                  disabled={isPending || isApproved}
                  onClick={() =>
                    runAction(() =>
                      adminApproveApplication(
                        application.id,
                        adminNote || undefined
                      )
                    )
                  }
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  {isApproved ? 'Already Approved' : 'Approve Application'}
                </Button>

                <Button
                  variant="outline"
                  className="gap-1 border-red-200 text-red-600 hover:bg-red-50"
                  disabled={isPending || isRejected}
                  onClick={() => setShowRejectDialog(true)}
                >
                  <XCircle className="h-4 w-4" />
                  {isRejected ? 'Already Rejected' : 'Reject Application'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Reject dialog ── */}
      {showRejectDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowRejectDialog(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-gray-900">Reject</h3>
            <p className="mt-1 text-sm text-gray-500">
              {payment?.status === 'PENDING'
                ? 'Reject the payment. A reason is required.'
                : 'Reject this application. A reason is required.'}
            </p>

            <div className="mt-4 space-y-2">
              <Label htmlFor="reject-reason">Reason *</Label>
              <Textarea
                id="reject-reason"
                rows={3}
                placeholder="Explain why this is being rejected..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
              />
            </div>

            {actionError && (
              <p className="mt-3 text-sm text-red-600">{actionError}</p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setShowRejectDialog(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button
                className="gap-1 bg-red-600 hover:bg-red-700"
                disabled={isPending || !rejectionReason.trim()}
                onClick={() =>
                  runAction(() => {
                    const reason = rejectionReason.trim();
                    if (payment?.status === 'PENDING') {
                      return adminRejectPayment(payment.id, reason);
                    }
                    return adminRejectApplication(application.id, reason);
                  })
                }
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Confirm Reject
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
