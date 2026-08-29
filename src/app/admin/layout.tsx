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
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-primary text-primary-foreground px-6 shadow-sm">
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">IKSS Admin Panel</h1>
        </div>
        <div className="flex items-center gap-4">
          <UserNav user={user} role={role} />
        </div>
      </header>
      <div className="flex flex-1">
        <aside className="w-64 flex-col border-r bg-muted/40 hidden md:flex">
          <nav className="grid gap-2 p-4 text-sm font-medium">
            <a href="/admin" className="flex items-center gap-3 rounded-lg px-3 py-2 text-primary transition-all bg-primary/10">
              Dashboard
            </a>
            <a href="/admin/activities" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/5">
              Activities
            </a>
            <a href="/admin/users" className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-primary/5">
              Users
            </a>
          </nav>
        </aside>
        <main className="flex-1 p-6">
          {children}
        </main>
      </div>
    </div>
  );
}