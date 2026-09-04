import Link from 'next/link';
import {
  Users,
  UserCheck,
  FileClock,
  CreditCard,
  CalendarDays,
  MessageSquare,
  ArrowUpRight,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { getAdminStats } from '@/actions/admin';

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      href: '/admin/users',
      tint: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'Total Members',
      value: stats.totalMembers,
      icon: UserCheck,
      href: '/admin/members',
      tint: 'bg-green-50 text-green-600',
    },
    {
      title: 'Pending Applications',
      value: stats.pendingApplications,
      icon: FileClock,
      href: '/admin/membership',
      tint: 'bg-yellow-50 text-yellow-600',
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments,
      icon: CreditCard,
      href: '/admin/payments',
      tint: 'bg-purple-50 text-purple-600',
    },
    {
      title: 'Upcoming Events',
      value: stats.upcomingEvents,
      icon: CalendarDays,
      href: '/admin/events',
      tint: 'bg-teal-50 text-teal-600',
    },
    {
      title: 'Pending Reviews',
      value: stats.pendingReviews,
      icon: MessageSquare,
      href: '/admin/reviews',
      tint: 'bg-rose-50 text-rose-600',
    },
  ];

  const maxDept = Math.max(1, ...stats.membersByDepartment.map((d) => d.count));
  const maxGrowth = Math.max(1, ...stats.membershipGrowth.map((g) => g.count));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Dashboard Overview
        </h1>
        <p className="text-muted-foreground text-sm">
          Key metrics and statistics for IKSS administrators.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.title} href={card.href}>
              <Card className="transition-all hover:border-green-200 hover:shadow-md">
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <p className="text-muted-foreground text-sm font-medium">
                      {card.title}
                    </p>
                    <p className="mt-1 text-3xl font-bold">{card.value}</p>
                  </div>
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.tint}`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Members by department */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Members by Department</CardTitle>
            <CardDescription>
              Distribution of approved members across departments.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.membersByDepartment.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-sm">
                No member data yet.
              </p>
            ) : (
              stats.membersByDepartment.map((d) => (
                <div key={d.department} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{d.department}</span>
                    <span className="text-muted-foreground">{d.count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-green-600"
                      style={{ width: `${(d.count / maxDept) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Membership growth */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Membership Growth</CardTitle>
            <CardDescription>
              New members joined per month (last 6).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.membershipGrowth.length === 0 ? (
              <p className="text-muted-foreground py-6 text-center text-sm">
                No growth data yet.
              </p>
            ) : (
              stats.membershipGrowth.map((g) => (
                <div key={g.month} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{g.month}</span>
                    <span className="text-muted-foreground">{g.count}</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{ width: `${(g.count / maxGrowth) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Event counts */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Events Summary</CardTitle>
          <CardDescription>Overview of event content.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4 text-center">
          <div className="rounded-xl bg-gray-50 p-4">
            <p className="text-2xl font-bold">{stats.totalEvents}</p>
            <p className="text-muted-foreground text-xs">Total Events</p>
          </div>
          <div className="rounded-xl bg-green-50 p-4">
            <p className="text-2xl font-bold text-green-700">
              {stats.publishedEvents}
            </p>
            <p className="text-muted-foreground text-xs">Published</p>
          </div>
          <div className="rounded-xl bg-teal-50 p-4">
            <p className="text-2xl font-bold text-teal-700">
              {stats.upcomingEvents}
            </p>
            <p className="text-muted-foreground text-xs">Upcoming</p>
          </div>
        </CardContent>
      </Card>

      <Link
        href="/admin/audit-logs"
        className="text-primary inline-flex items-center gap-1 text-sm font-medium hover:underline"
      >
        View audit logs <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}
