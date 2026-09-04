import { getAdminAuditLogs } from '@/actions/admin';
import { AuditLogTable } from '@/components/admin/audit-log-table';

export const metadata = { title: 'Admin — Audit Logs' };

export default async function AdminAuditLogsPage() {
  const { data: logs, error } = await getAdminAuditLogs(200);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-muted-foreground text-sm">
          A record of important administrative actions for accountability.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <AuditLogTable logs={logs ?? []} />
      )}
    </div>
  );
}
