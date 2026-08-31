import { adminGetApplications } from '@/actions/membership';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminMembershipTable } from '@/components/admin/membership-table';

export const metadata = { title: 'Admin — Membership Applications' };

interface PageProps {
  searchParams: Promise<{ status?: string; search?: string }>;
}

export default async function AdminMembershipPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') redirect('/dashboard');

  const params = await searchParams;
  const { data: applications, error } = await adminGetApplications({
    status: params.status,
    search: params.search,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Membership Applications
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Review, verify payment and approve or reject membership applications.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load applications: {error}
        </div>
      ) : (
        <AdminMembershipTable
          applications={applications ?? []}
          currentStatus={params.status ?? 'ALL'}
          currentSearch={params.search ?? ''}
        />
      )}
    </div>
  );
}
