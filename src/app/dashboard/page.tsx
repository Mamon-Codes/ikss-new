import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getUser, getCurrentUserRole, getUserProfile } from '@/lib/auth';
import { getUserApplicationStatus, getMyApplication } from '@/actions/membership';
import { getMyReviews } from '@/actions/reviews';
import { getUpcomingEvents } from '@/actions/events';
import {
  User,
  CreditCard,
  FileText,
  Calendar,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  Clock,
  XCircle,
} from 'lucide-react';
import type { ApplicationStatus, PaymentStatus } from '@/types';

const statusIcon: Record<ApplicationStatus, React.ReactNode> = {
  SUBMITTED: <Clock className="h-4 w-4 text-blue-600" />,
  PAYMENT_PENDING: <CreditCard className="h-4 w-4 text-yellow-600" />,
  PAYMENT_VERIFIED: <CheckCircle className="h-4 w-4 text-teal-600" />,
  UNDER_REVIEW: <Clock className="h-4 w-4 text-purple-600" />,
  APPROVED: <CheckCircle className="h-4 w-4 text-green-600" />,
  REJECTED: <XCircle className="h-4 w-4 text-red-600" />,
  CANCELLED: <XCircle className="h-4 w-4 text-gray-500" />,
};

const statusLabel: Record<ApplicationStatus, string> = {
  SUBMITTED: 'Submitted',
  PAYMENT_PENDING: 'Payment Pending',
  PAYMENT_VERIFIED: 'Payment Verified',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
};

const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: 'Pending Verification',
  VERIFIED: 'Verified',
  REJECTED: 'Rejected',
};

export default async function DashboardPage() {
  const user = await getUser();
  const role = await getCurrentUserRole();
  const profile = await getUserProfile();
  const userName = profile?.full_name || user?.user_metadata?.full_name || 'User';

  // Fetch all data in parallel
  const [{ data: membershipStatus }, { data: application }, { data: reviews }, upcomingEvents] =
    await Promise.all([
      getUserApplicationStatus(),
      getMyApplication(),
      getMyReviews(),
      getUpcomingEvents(3).catch(() => []),
    ]);

  const isMember = membershipStatus?.isMember ?? false;
  const hasApplication = (membershipStatus?.applications?.length ?? 0) > 0;
  const currentApplication = hasApplication ? membershipStatus?.applications[0] : null;
  const payment = application?.payment
    ? Array.isArray(application.payment)
      ? application.payment[0]
      : application.payment
    : null;

  return (
    <div className="space-y-6">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back, {userName}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Here's an overview of your IKSS account.
        </p>
      </div>

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Membership status */}
        <Link href="/dashboard/membership">
          <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Membership
              </CardTitle>
              <FileText className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {isMember ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="text-lg font-bold text-green-600">
                      Active Member
                    </span>
                  </>
                ) : currentApplication ? (
                  <>
                    {statusIcon[currentApplication.status as ApplicationStatus]}
                    <span className="text-sm font-medium">
                      {statusLabel[currentApplication.status as ApplicationStatus]}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground text-sm">
                    Not a member
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Payment status */}
        <Link href="/dashboard/payments">
          <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Payment
              </CardTitle>
              <CreditCard className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              {payment ? (
                <div className="flex items-center gap-2">
                  <Badge
                    className={
                      payment.status === 'VERIFIED'
                        ? 'bg-green-100 text-green-800'
                        : payment.status === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                    }
                  >
                    {paymentStatusLabel[payment.status as PaymentStatus] ||
                      payment.status}
                  </Badge>
                  <span className="text-muted-foreground text-xs">
                    {payment.currency} {payment.amount}
                  </span>
                </div>
              ) : (
                <span className="text-muted-foreground text-sm">
                  No payment
                </span>
              )}
            </CardContent>
          </Card>
        </Link>

        {/* Upcoming events */}
        <Link href="/dashboard/events">
          <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Upcoming Events
              </CardTitle>
              <Calendar className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <span className="text-lg font-bold">
                {upcomingEvents.length}
              </span>
              <span className="text-muted-foreground ml-1 text-sm">
                {upcomingEvents.length === 1 ? 'event' : 'events'}
              </span>
            </CardContent>
          </Card>
        </Link>

        {/* My reviews */}
        <Link href="/dashboard/reviews">
          <Card className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                My Reviews
              </CardTitle>
              <MessageSquare className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <span className="text-lg font-bold">
                {reviews?.length ?? 0}
              </span>
              <span className="text-muted-foreground ml-1 text-sm">
                {reviews?.length === 1 ? 'review' : 'reviews'}
              </span>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Main content grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Profile card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Profile
            </CardTitle>
            <CardDescription>Your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Name</p>
                <p className="font-medium">
                  {profile?.full_name || 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Email</p>
                <p className="font-medium truncate">
                  {profile?.email || user?.email || 'Not set'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Role</p>
                <Badge variant="outline">{role || 'USER'}</Badge>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Member</p>
                <Badge
                  className={
                    isMember
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-600'
                  }
                >
                  {isMember ? 'Yes' : 'No'}
                </Badge>
              </div>
            </div>
            <Link
              href="/dashboard/profile"
              className="text-primary mt-2 inline-flex items-center gap-1 text-sm hover:underline"
            >
              Edit profile <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>

        {/* Application status card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Application Status
            </CardTitle>
            <CardDescription>
              {hasApplication
                ? `Reference: ${currentApplication?.reference_id}`
                : 'No active application'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {hasApplication ? (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {statusIcon[currentApplication!.status as ApplicationStatus]}
                  <span className="font-medium">
                    {statusLabel[currentApplication!.status as ApplicationStatus]}
                  </span>
                </div>

                {/* Progress indicator */}
                <div className="flex items-center gap-1">
                  {(
                    [
                      'SUBMITTED',
                      'PAYMENT_PENDING',
                      'PAYMENT_VERIFIED',
                      'UNDER_REVIEW',
                      'APPROVED',
                    ] as ApplicationStatus[]
                  ).map((step, i) => {
                    const steps = [
                      'SUBMITTED',
                      'PAYMENT_PENDING',
                      'PAYMENT_VERIFIED',
                      'UNDER_REVIEW',
                      'APPROVED',
                    ];
                    const currentIdx = steps.indexOf(
                      currentApplication!.status as ApplicationStatus
                    );
                    const isCompleted = i <= currentIdx;
                    const isCurrent = step === currentApplication!.status;

                    return (
                      <div key={step} className="flex flex-1 items-center">
                        <div
                          className={`h-2 flex-1 rounded-full ${
                            isCompleted
                              ? 'bg-green-500'
                              : 'bg-gray-200'
                          } ${isCurrent ? 'ring-2 ring-green-300' : ''}`}
                        />
                      </div>
                    );
                  })}
                </div>

                <Link
                  href="/dashboard/membership"
                  className="text-primary inline-flex items-center gap-1 text-sm hover:underline"
                >
                  View details <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  You haven't applied for membership yet.
                </p>
                <Link
                  href="/join"
                  className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
                >
                  Apply for membership <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming events */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Upcoming Events
            </CardTitle>
            <CardDescription>Events you might be interested in</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingEvents.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                No upcoming events at the moment.
              </p>
            ) : (
              <div className="space-y-3">
                {upcomingEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.slug}`}
                    className="hover:bg-muted/50 flex items-center gap-3 rounded-lg p-2 transition-colors"
                  >
                    <div className="bg-primary/10 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg">
                      <Calendar className="text-primary h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {event.title}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {event.start_at
                          ? new Date(event.start_at).toLocaleDateString(
                              'en-BD',
                              {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )
                          : 'Date TBA'}
                        {event.location && ` • ${event.location}`}
                      </p>
                    </div>
                  </Link>
                ))}
                <Link
                  href="/dashboard/events"
                  className="text-primary mt-2 inline-flex items-center gap-1 text-sm hover:underline"
                >
                  View all events <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* My reviews */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              My Reviews
            </CardTitle>
            <CardDescription>Your submitted reviews</CardDescription>
          </CardHeader>
          <CardContent>
            {reviews && reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.slice(0, 3).map((review) => (
                  <div
                    key={review.id}
                    className="border-border rounded-lg border p-3"
                  >
                    <div className="flex items-center justify-between">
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
                      {review.rating && (
                        <span className="text-xs text-gray-500">
                          {review.rating}/5
                        </span>
                      )}
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                      {review.review_text}
                    </p>
                  </div>
                ))}
                <Link
                  href="/dashboard/reviews"
                  className="text-primary mt-2 inline-flex items-center gap-1 text-sm hover:underline"
                >
                  Manage reviews <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-muted-foreground text-sm">
                  You haven't submitted any reviews yet.
                </p>
                <Link
                  href="/dashboard/reviews"
                  className="text-primary inline-flex items-center gap-1 text-sm hover:underline"
                >
                  Write a review <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Admin access */}
      {role === 'ADMIN' && (
        <Card className="border-primary/50 shadow-sm">
          <CardHeader>
            <CardTitle>Admin Access</CardTitle>
            <CardDescription>
              You have administrator privileges.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              You can access the Admin Panel to manage users, events, and other
              content.
            </p>
            <Link
              href="/admin"
              className="text-primary mt-2 inline-flex items-center gap-1 text-sm hover:underline"
            >
              Go to Admin Panel <ArrowRight className="h-3 w-3" />
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
