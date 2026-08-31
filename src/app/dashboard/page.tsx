import { getUser, getCurrentUserRole } from '@/lib/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { getUserApplicationStatus } from '@/actions/membership';

export default async function DashboardPage() {
  const user = await getUser();
  const role = await getCurrentUserRole();
  const userName = user?.user_metadata?.full_name || 'User';
  const { data: membershipStatus } = await getUserApplicationStatus();

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Membership status card */}
      {membershipStatus && user && !membershipStatus.isMember && (
        <Card>
          <CardHeader>
            <CardTitle>Membership Status</CardTitle>
            <CardDescription>Your membership application</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-2 text-sm">
              {membershipStatus.applications.length > 0
                ? 'You have an active application under review.'
                : 'You are not a member yet.'}
            </p>
            <a
              href="/join"
              className="text-primary mt-2 inline-block text-sm hover:underline"
            >
              {membershipStatus.applications.length > 0
                ? 'View application status &rarr;'
                : 'Apply for membership &rarr;'}
            </a>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Welcome back, {userName}</CardTitle>
          <CardDescription>
            Your current role is {role || 'USER'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">
            This is your protected dashboard. Only authenticated users can see
            this.
          </p>
        </CardContent>
      </Card>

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
            <a
              href="/admin"
              className="text-primary mt-2 inline-block text-sm hover:underline"
            >
              Go to Admin Panel &rarr;
            </a>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
