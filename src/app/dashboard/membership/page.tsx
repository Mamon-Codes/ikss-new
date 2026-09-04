import Link from 'next/link';
import { getMyApplication } from '@/actions/membership';
import { getUserApplicationStatus } from '@/actions/membership';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle,
  Clock,
  XCircle,
  CreditCard,
  FileText,
  ArrowRight,
  File,
} from 'lucide-react';
import type { ApplicationStatus, PaymentStatus } from '@/types';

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
    icon: <FileText className="h-5 w-5 text-purple-600" />,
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
    icon: <XCircle className="h-5 w-5 text-gray-500" />,
    description: 'This application has been cancelled.',
  },
};

const paymentMethodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: 'Pending Verification',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
};

export default async function MembershipPage() {
  const [{ data: application }, { data: membershipStatus }] = await Promise.all(
    [getMyApplication(), getUserApplicationStatus()]
  );

  const isMember = membershipStatus?.isMember ?? false;

  if (!application && !isMember) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Membership</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Apply for IKSS membership to join our community.
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <File className="text-border mx-auto mb-4 h-12 w-12" />
            <h2 className="text-foreground text-lg font-semibold">
              No Application Yet
            </h2>
            <p className="text-foreground-muted mt-2 text-sm">
              You haven&apos;t submitted a membership application yet.
            </p>
            <Link
              href="/join"
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover mt-6 inline-flex items-center gap-1 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              Apply for Membership <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const status = application?.status as ApplicationStatus;
  const config = statusConfig[status] ?? statusConfig.SUBMITTED;
  const payment = application?.payment
    ? Array.isArray(application.payment)
      ? application.payment[0]
      : application.payment
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Membership</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your membership application and status.
        </p>
      </div>

      {/* Status card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            {config.icon}
            <div>
              <CardTitle>Application Status</CardTitle>
              <CardDescription>
                Ref:{' '}
                <span className="font-mono font-semibold">
                  {application?.reference_id}
                </span>
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Badge className={`${config.color} border-0 px-3 py-1 text-sm`}>
            {config.label}
          </Badge>
          <p className="text-muted-foreground text-sm">{config.description}</p>

          {application?.admin_note && (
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
      {application && (
        <Card>
          <CardHeader>
            <CardTitle>Application Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
      )}

      {/* Payment details */}
      {payment && (
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
              {payment.rejection_reason && (
                <div className="sm:col-span-2">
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
    </div>
  );
}
