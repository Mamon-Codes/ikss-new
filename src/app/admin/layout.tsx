import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import { getUser, getCurrentUserRole } from '@/lib/auth';
import { UserNav } from '@/components/common/user-nav';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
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
          <Link
            href="/"
            className="text-primary-foreground/80 hover:text-primary-foreground inline-flex items-center gap-1.5 text-sm transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            View Site
          </Link>
          <UserNav user={user} role={role} />
        </div>
      </header>
      <div className="flex flex-1">
        <AdminSidebar />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
