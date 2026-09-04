'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { adminVerifyPayment, adminRejectPayment } from '@/actions/membership';
import type { AdminPaymentRow } from '@/actions/admin';

interface PaymentsTableProps {
  payments: AdminPaymentRow[];
  currentStatus: string;
  currentMethod: string;
  currentSearch: string;
}

const STATUS_FILTERS = ['ALL', 'PENDING', 'VERIFIED', 'REJECTED'] as const;
const METHOD_FILTERS = ['ALL', 'BKASH', 'NAGAD', 'ROCKET', 'CASH'] as const;

const methodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

function statusBadge(status: string) {
  if (status === 'VERIFIED')
    return (
      <Badge className="border-0 bg-teal-100 text-teal-800">Verified</Badge>
    );
  if (status === 'REJECTED')
    return <Badge className="border-0 bg-red-100 text-red-800">Rejected</Badge>;
  return (
    <Badge className="border-0 bg-yellow-100 text-yellow-800">Pending</Badge>
  );
}

export function PaymentsTable({
  payments,
  currentStatus,
  currentMethod,
  currentSearch,
}: PaymentsTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function buildQuery(status: string, method: string, s: string) {
    return `/admin/payments?status=${status}&method=${method}&search=${encodeURIComponent(s || '')}`;
  }

  function applyFilter(status: string, method: string) {
    router.push(buildQuery(status, method, search));
  }

  function applySearch() {
    router.push(buildQuery(currentStatus, currentMethod, search));
  }

  function verify(p: AdminPaymentRow) {
    setPendingId(p.id);
    startTransition(async () => {
      const res = await adminVerifyPayment(p.id);
      setPendingId(null);
      if (res.success) router.refresh();
      else alert(res.error ?? 'Verification failed');
    });
  }

  function reject(p: AdminPaymentRow) {
    const reason = window.prompt('Reason for rejecting this payment:');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('A rejection reason is required.');
      return;
    }
    setPendingId(p.id);
    startTransition(async () => {
      const res = await adminRejectPayment(p.id, reason);
      setPendingId(null);
      if (res.success) router.refresh();
      else alert(res.error ?? 'Rejection failed');
    });
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => applyFilter(s, currentMethod)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStatus === s
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
          <span className="mx-1 w-px self-stretch bg-gray-200" />
          {METHOD_FILTERS.map((m) => (
            <button
              key={m}
              onClick={() => applyFilter(currentStatus, m)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentMethod === m
                  ? 'bg-emerald-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {m === 'ALL' ? 'All Methods' : methodLabel[m]}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ref, name, txn..."
              className="w-56 pl-8"
              onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            />
          </div>
          <Button variant="outline" onClick={applySearch} type="button">
            Search
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Reference</TableHead>
              <TableHead>Applicant</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Details</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-10 text-center text-gray-400"
                >
                  No payments found.
                </TableCell>
              </TableRow>
            ) : (
              payments.map((p) => (
                <TableRow key={p.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-mono text-xs font-semibold">
                    {p.reference_id}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium text-gray-800">
                      {p.applicant_name}
                    </div>
                    <div className="text-xs text-gray-500">{p.email}</div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {methodLabel[p.payment_method] ?? p.payment_method}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {p.currency} {p.amount}
                  </TableCell>
                  <TableCell className="text-xs text-gray-500">
                    {p.payment_method === 'CASH' ? (
                      <span>Cash: {p.cash_received_by || '—'}</span>
                    ) : (
                      <span>
                        Txn: {p.transaction_id || '—'}
                        <br />
                        Phone: {p.sender_phone || '—'}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>{statusBadge(p.status)}</TableCell>
                  <TableCell className="text-xs text-gray-500">
                    {new Date(p.created_at).toLocaleDateString('en-BD', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    {p.status === 'PENDING' ? (
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          className="bg-green-700 hover:bg-green-800"
                          disabled={isPending && pendingId === p.id}
                          onClick={() => verify(p)}
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" /> Verify
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isPending && pendingId === p.id}
                          onClick={() => reject(p)}
                        >
                          <XCircle className="mr-1 h-4 w-4" /> Reject
                        </Button>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
