import Link from 'next/link';
import { Home } from 'lucide-react';
import { getUser, getCurrentUserRole } from '@/lib/auth';
import { UserNav } from '@/components/common/user-nav';
import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  if (!user) {
    redirect('/login');
  }

  const role = await getCurrentUserRole();
  const displayRole = role || 'USER';

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-background sticky top-0 z-10 flex h-16 items-center gap-4 border-b px-6">
        <div className="flex flex-1 items-center gap-4">
          <h1 className="text-xl font-bold tracking-tight">IKSS Dashboard</h1>
          <Link
            href="/"
            className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <UserNav user={user} role={displayRole} />
        </div>
      </header>
      <div className="flex flex-1">
        <DashboardSidebar />
        <main className="bg-muted/40 flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
