import { adminGetPayments } from '@/actions/admin';
import { PaymentsTable } from '@/components/admin/payments-table';

export const metadata = { title: 'Admin — Payments' };

interface PageProps {
  searchParams: Promise<{
    status?: string;
    method?: string;
    search?: string;
  }>;
}

export default async function AdminPaymentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const currentStatus = params.status || 'ALL';
  const currentMethod = params.method || 'ALL';
  const currentSearch = params.search || '';

  const { data: payments, error } = await adminGetPayments({
    status: currentStatus,
    method: currentMethod,
    search: currentSearch,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Payments</h1>
        <p className="text-muted-foreground text-sm">
          Verify or reject membership payments. Only verified payments allow
          application approval.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <PaymentsTable
          payments={payments ?? []}
          currentStatus={currentStatus}
          currentMethod={currentMethod}
          currentSearch={currentSearch}
        />
      )}
    </div>
  );
}
