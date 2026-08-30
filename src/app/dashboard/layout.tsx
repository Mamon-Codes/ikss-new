import { getUser, getCurrentUserRole } from '@/lib/auth';
import { UserNav } from '@/components/common/user-nav';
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
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">IKSS Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <UserNav user={user} role={displayRole} />
        </div>
      </header>
      <main className="bg-muted/40 flex-1 p-6">{children}</main>
    </div>
  );
}
