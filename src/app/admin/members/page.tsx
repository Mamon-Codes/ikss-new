import { getAdminMembers } from '@/actions/admin';
import { MembersTable } from '@/components/admin/members-table';

export const metadata = { title: 'Admin — Members' };

interface PageProps {
  searchParams: Promise<{ status?: string; search?: string }>;
}

export default async function AdminMembersPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentStatus = params.status || 'ALL';
  const currentSearch = params.search || '';

  const { data: members, error } = await getAdminMembers({
    status: currentStatus,
    search: currentSearch,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Members</h1>
        <p className="text-muted-foreground text-sm">
          View and manage approved members. Suspend or restore membership as
          needed.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <MembersTable
          members={members ?? []}
          currentStatus={currentStatus}
          currentSearch={currentSearch}
        />
      )}
    </div>
  );
}
