import Link from 'next/link';
import { getUser, getCurrentUserRole } from '@/lib/auth';
import { UserNav } from '@/components/common/user-nav';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  if (!user) {
    redirect('/login');
  }

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') {
    redirect('/dashboard');
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="bg-primary text-primary-foreground sticky top-0 z-10 flex h-16 items-center gap-4 border-b px-6 shadow-sm">
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">IKSS Admin Panel</h1>
        </div>
        <div className="flex items-center gap-4">
          <UserNav user={user} role={role} />
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="bg-muted/40 hidden w-64 flex-col border-r md:flex">
          <nav className="grid gap-2 p-4 text-sm font-medium">
            <Link
              href="/admin"
              className="text-primary bg-primary/10 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Dashboard
            </Link>
            <Link
              href="/admin/activities"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Activities
            </Link>
            <Link
              href="/admin/events"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Events
            </Link>
            <Link
              href="/admin/membership"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Membership
            </Link>
            <Link
              href="/admin/reviews"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Reviews
            </Link>
            <Link
              href="/admin/users"
              className="text-muted-foreground hover:text-primary hover:bg-primary/5 flex items-center gap-3 rounded-lg px-3 py-2 transition-all"
            >
              Users
            </Link>
          </nav>
        </aside>
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
