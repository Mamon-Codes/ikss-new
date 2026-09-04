'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Ban, RotateCcw } from 'lucide-react';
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
import { adminSuspendMember, adminRestoreMember } from '@/actions/admin';
import type { AdminMemberRow } from '@/actions/admin';

interface MembersTableProps {
  members: AdminMemberRow[];
  currentStatus: string;
  currentSearch: string;
}

const STATUS_FILTERS = ['ALL', 'ACTIVE', 'SUSPENDED', 'LEFT'] as const;

function statusBadge(status: string) {
  if (status === 'ACTIVE')
    return (
      <Badge className="border-0 bg-green-100 text-green-800">Active</Badge>
    );
  if (status === 'SUSPENDED')
    return (
      <Badge className="border-0 bg-red-100 text-red-800">Suspended</Badge>
    );
  return <Badge className="border-0 bg-gray-100 text-gray-600">Left</Badge>;
}

export function MembersTable({
  members,
  currentStatus,
  currentSearch,
}: MembersTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function applyFilter(status: string) {
    router.push(
      `/admin/members?status=${status}&search=${encodeURIComponent(search || '')}`
    );
  }

  function applySearch() {
    router.push(
      `/admin/members?status=${currentStatus}&search=${encodeURIComponent(search || '')}`
    );
  }

  function suspend(m: AdminMemberRow) {
    if (!confirm(`Suspend ${m.full_name || m.email}?`)) return;
    setPendingId(m.id);
    startTransition(async () => {
      const res = await adminSuspendMember(m.id);
      setPendingId(null);
      if (res.success) router.refresh();
      else alert(res.error ?? 'Suspension failed');
    });
  }

  function restore(m: AdminMemberRow) {
    setPendingId(m.id);
    startTransition(async () => {
      const res = await adminRestoreMember(m.id);
      setPendingId(null);
      if (res.success) router.refresh();
      else alert(res.error ?? 'Restore failed');
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => applyFilter(s)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStatus === s
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s === 'ALL' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, dept..."
              className="w-56 pl-8"
              onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            />
          </div>
          <Button variant="outline" onClick={applySearch} type="button">
            Search
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead>Member</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-gray-400"
                >
                  No members found.
                </TableCell>
              </TableRow>
            ) : (
              members.map((m) => (
                <TableRow key={m.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-medium text-gray-800">
                    {m.full_name || '—'}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {m.email}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {m.department || '—'}
                  </TableCell>
                  <TableCell>{statusBadge(m.membership_status)}</TableCell>
                  <TableCell className="text-xs text-gray-500">
                    {new Date(m.joined_at).toLocaleDateString('en-BD', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    {m.membership_status === 'ACTIVE' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isPending && pendingId === m.id}
                        onClick={() => suspend(m)}
                      >
                        <Ban className="mr-1 h-4 w-4" /> Suspend
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="bg-green-700 hover:bg-green-800"
                        disabled={isPending && pendingId === m.id}
                        onClick={() => restore(m)}
                      >
                        <RotateCcw className="mr-1 h-4 w-4" /> Restore
                      </Button>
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
