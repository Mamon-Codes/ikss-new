import { getAdminUsers } from '@/actions/admin';
import { UsersTable } from '@/components/admin/users-table';

export const metadata = { title: 'Admin — Users' };

interface PageProps {
  searchParams: Promise<{ status?: string; search?: string }>;
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentStatus = params.status || 'all';
  const currentSearch = params.search || '';

  const { data: users, error } = await getAdminUsers({
    status: currentStatus,
    search: currentSearch,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="text-muted-foreground text-sm">
          View, search and manage user accounts. Prefer deactivation over
          deletion.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <UsersTable
          users={users ?? []}
          currentStatus={currentStatus}
          currentSearch={currentSearch}
        />
      )}
    </div>
  );
}
