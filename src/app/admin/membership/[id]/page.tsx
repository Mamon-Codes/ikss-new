import { adminGetApplication } from '@/actions/membership';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { AdminApplicationDetail } from '@/components/admin/application-detail';

export const metadata = { title: 'Admin — Application Detail' };

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminApplicationDetailPage({
  params,
}: PageProps) {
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

  const { id } = await params;
  const { data: application, error } = await adminGetApplication(id);

  if (error || !application) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error ?? 'Application not found'}
      </div>
    );
  }

  return <AdminApplicationDetail application={application} />;
}
