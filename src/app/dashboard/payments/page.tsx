import { getMyApplication } from '@/actions/membership';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';
import type { PaymentStatus } from '@/types';

const paymentMethodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

const paymentStatusConfig: Record<
  PaymentStatus,
  { label: string; color: string; icon: React.ReactNode }
> = {
  PENDING: {
    label: 'Pending Verification',
    color: 'bg-yellow-100 text-yellow-800',
    icon: <Clock className="h-5 w-5 text-yellow-600" />,
  },
  VERIFIED: {
    label: 'Verified',
    color: 'bg-green-100 text-green-800',
    icon: <CheckCircle className="h-5 w-5 text-green-600" />,
  },
  REJECTED: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-800',
    icon: <XCircle className="h-5 w-5 text-red-600" />,
  },
};

export default async function PaymentsPage() {
  const { data: application } = await getMyApplication();

  const payment = application?.payment
    ? Array.isArray(application.payment)
      ? application.payment[0]
      : application.payment
    : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your membership payment status and details.
        </p>
      </div>

      {!payment ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <CreditCard className="text-border mx-auto mb-4 h-12 w-12" />
            <h2 className="text-foreground text-lg font-semibold">
              No Payment Found
            </h2>
            <p className="text-foreground-muted mt-2 text-sm">
              You haven&apos;t submitted a payment yet. Apply for membership to
              get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Payment status card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                {paymentStatusConfig[payment.status as PaymentStatus].icon}
                <div>
                  <CardTitle>Payment Status</CardTitle>
                  <CardDescription>
                    {paymentMethodLabel[payment.payment_method] ??
                      payment.payment_method}{' '}
                    payment
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Badge
                className={`${
                  paymentStatusConfig[payment.status as PaymentStatus].color
                } border-0 px-3 py-1 text-sm`}
              >
                {paymentStatusConfig[payment.status as PaymentStatus].label}
              </Badge>
            </CardContent>
          </Card>

          {/* Payment details */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                    Amount
                  </dt>
                  <dd className="mt-0.5 text-lg font-bold text-gray-800">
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
                {payment.cash_note && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                      Cash Note
                    </dt>
                    <dd className="mt-0.5 text-sm text-gray-800">
                      {payment.cash_note}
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
                {payment.verified_at && (
                  <div>
                    <dt className="text-xs font-medium tracking-wide text-gray-500 uppercase">
                      {payment.status === 'VERIFIED'
                        ? 'Verified At'
                        : 'Rejected At'}
                    </dt>
                    <dd className="mt-0.5 text-sm text-gray-800">
                      {new Date(payment.verified_at).toLocaleDateString(
                        'en-BD',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }
                      )}
                    </dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
