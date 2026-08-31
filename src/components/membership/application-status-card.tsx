'use client';

import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  CreditCard,
  User,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { ApplicationStatus, PaymentStatus } from '@/types';

interface ApplicationStatusCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  application: any;
}

const statusConfig: Record<
  ApplicationStatus,
  { label: string; color: string; icon: React.ReactNode; description: string }
> = {
  SUBMITTED: {
    label: 'Submitted',
    color: 'bg-blue-100 text-blue-800',
    icon: <Clock className="h-5 w-5 text-blue-600" />,
    description: 'Your application has been received.',
  },
  PAYMENT_PENDING: {
    label: 'Payment Under Review',
    color: 'bg-yellow-100 text-yellow-800',
    icon: <CreditCard className="h-5 w-5 text-yellow-600" />,
    description: 'Your payment information is being reviewed by an admin.',
  },
  PAYMENT_VERIFIED: {
    label: 'Payment Verified',
    color: 'bg-teal-100 text-teal-800',
    icon: <CheckCircle className="h-5 w-5 text-teal-600" />,
    description:
      'Your payment has been verified. Your application is under review.',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    color: 'bg-purple-100 text-purple-800',
    icon: <User className="h-5 w-5 text-purple-600" />,
    description: 'Your application is being reviewed by our team.',
  },
  APPROVED: {
    label: 'Approved — Welcome!',
    color: 'bg-green-100 text-green-800',
    icon: <CheckCircle className="h-5 w-5 text-green-600" />,
    description: 'Congratulations! Your membership has been approved.',
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800',
    icon: <XCircle className="h-5 w-5 text-red-600" />,
    description: 'Unfortunately, your application was not approved.',
  },
  CANCELLED: {
    label: 'Cancelled',
    color: 'bg-gray-100 text-gray-600',
    icon: <AlertCircle className="h-5 w-5 text-gray-500" />,
    description: 'This application has been cancelled.',
  },
};

const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: 'Pending Verification',
  VERIFIED: 'Verified ✓',
  REJECTED: 'Rejected ✗',
};

const paymentMethodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

export function ApplicationStatusCard({
  application,
}: ApplicationStatusCardProps) {
  const status = application.status as ApplicationStatus;
  const config = statusConfig[status] ?? statusConfig.SUBMITTED;
  const payment = Array.isArray(application.payment)
    ? application.payment[0]
    : application.payment;

  return (
    <div className="space-y-6">
      {/* Main status card */}
      <Card className="border-0 shadow-lg">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            {config.icon}
            <div>
              <CardTitle className="text-xl">Application Status</CardTitle>
              <p className="mt-0.5 text-sm text-gray-500">
                Ref:{' '}
                <span className="font-mono font-semibold">
                  {application.reference_id}
                </span>
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Badge className={`${config.color} border-0 px-3 py-1 text-sm`}>
              {config.label}
            </Badge>
          </div>
          <p className="text-gray-600">{config.description}</p>

          {application.admin_note && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <p className="mb-1 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                Admin Note
              </p>
              <p className="text-sm text-gray-700">{application.admin_note}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Application details */}
      <Card className="border-0 shadow-md">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Your Application Details</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-6">
            {[
              { label: 'Full Name', value: application.full_name },
              { label: 'Department', value: application.department },
              {
                label: 'Registration No.',
                value: application.registration_number,
              },
              { label: 'Phone', value: application.phone },
              { label: 'Email', value: application.email },
            ].map(({ label, value }) => (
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

      {/* Payment details */}
      {payment && (
        <Card className="border-0 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Payment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-y-3 sm:grid-cols-2 sm:gap-x-6">
              <div>
                <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Amount
                </dt>
                <dd className="mt-0.5 text-sm text-gray-800">
                  {payment.currency} {payment.amount}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Method
                </dt>
                <dd className="mt-0.5 text-sm text-gray-800">
                  {paymentMethodLabel[payment.payment_method] ??
                    payment.payment_method}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                  Payment Status
                </dt>
                <dd className="mt-0.5 text-sm text-gray-800">
                  {paymentStatusLabel[payment.status as PaymentStatus] ??
                    payment.status}
                </dd>
              </div>
              {payment.transaction_id && (
                <div>
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Transaction ID
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm text-gray-800">
                    {payment.transaction_id}
                  </dd>
                </div>
              )}
              {payment.sender_phone && (
                <div>
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Sender Phone
                  </dt>
                  <dd className="mt-0.5 text-sm text-gray-800">
                    {payment.sender_phone}
                  </dd>
                </div>
              )}
              {payment.cash_received_by && (
                <div>
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Cash Received By
                  </dt>
                  <dd className="mt-0.5 text-sm text-gray-800">
                    {payment.cash_received_by}
                  </dd>
                </div>
              )}
              {payment.rejection_reason && (
                <div className="col-span-2">
                  <dt className="text-xs font-medium tracking-wide text-red-500 uppercase">
                    Rejection Reason
                  </dt>
                  <dd className="mt-0.5 text-sm text-red-700">
                    {payment.rejection_reason}
                  </dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      )}

      <p className="text-center text-xs text-gray-400">
        Submitted on{' '}
        {new Date(application.created_at).toLocaleDateString('en-BD', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </p>
    </div>
  );
}
