import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { AdminAuditLogRow } from '@/actions/admin';

interface AuditLogTableProps {
  logs: AdminAuditLogRow[];
}

function formatAction(action: string) {
  return action
    .replace(/^ADMIN_/, '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AuditLogTable({ logs }: AuditLogTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead>Action</TableHead>
            <TableHead>Admin</TableHead>
            <TableHead>Target</TableHead>
            <TableHead>Details</TableHead>
            <TableHead>Time</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {logs.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="py-10 text-center text-gray-400"
              >
                No audit logs yet.
              </TableCell>
            </TableRow>
          ) : (
            logs.map((log) => (
              <TableRow key={log.id} className="hover:bg-gray-50/50">
                <TableCell>
                  <Badge className="border-0 bg-indigo-50 text-indigo-700">
                    {formatAction(log.action)}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-gray-700">
                  {log.admin_name || '—'}
                </TableCell>
                <TableCell className="text-xs text-gray-500">
                  {log.target_type ? (
                    <>
                      {log.target_type}
                      {log.target_id ? (
                        <span className="block font-mono text-[10px] text-gray-400">
                          {log.target_id.slice(0, 8)}…
                        </span>
                      ) : null}
                    </>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell className="max-w-xs truncate text-xs text-gray-500">
                  {log.metadata ? JSON.stringify(log.metadata) : '—'}
                </TableCell>
                <TableCell className="text-xs text-gray-500">
                  {new Date(log.created_at).toLocaleString('en-BD', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
