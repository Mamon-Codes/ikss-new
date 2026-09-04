'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Search, UserX, UserCheck } from 'lucide-react';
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
import { adminToggleUserActive } from '@/actions/admin';
import type { AdminUserRow } from '@/actions/admin';

interface UsersTableProps {
  users: AdminUserRow[];
  currentSearch: string;
  currentStatus: string;
}

const STATUS_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'member', label: 'Members' },
  { value: 'non-member', label: 'Non-members' },
];

function membershipBadge(status: string | null) {
  if (status === 'ACTIVE')
    return (
      <Badge className="border-0 bg-green-100 text-green-800">Member</Badge>
    );
  if (status === 'SUSPENDED')
    return (
      <Badge className="border-0 bg-red-100 text-red-800">Suspended</Badge>
    );
  return <Badge className="border-0 bg-gray-100 text-gray-600">—</Badge>;
}

export function UsersTable({
  users,
  currentSearch,
  currentStatus,
}: UsersTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function applyFilter(status: string) {
    router.push(
      `/admin/users?status=${status}&search=${encodeURIComponent(search || '')}`
    );
  }

  function applySearch() {
    router.push(
      `/admin/users?status=${currentStatus}&search=${encodeURIComponent(search || '')}`
    );
  }

  function toggleActive(user: AdminUserRow) {
    if (
      !confirm(
        `Are you sure you want to ${user.is_active ? 'deactivate' : 'activate'} ${user.full_name || user.email}?`
      )
    )
      return;
    setPendingId(user.id);
    startTransition(async () => {
      const res = await adminToggleUserActive(user.id, !user.is_active);
      setPendingId(null);
      if (res.success) {
        router.refresh();
      } else {
        alert(res.error ?? 'Action failed');
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => applyFilter(f.value)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStatus === f.value
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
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
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Membership</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-gray-400"
                >
                  No users found.
                </TableCell>
              </TableRow>
            ) : (
              users.map((u) => (
                <TableRow key={u.id} className="hover:bg-gray-50/50">
                  <TableCell className="font-medium text-gray-800">
                    {u.full_name || '—'}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {u.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={`border-0 ${
                        u.role === 'ADMIN'
                          ? 'bg-indigo-100 text-indigo-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {u.role}
                    </Badge>
                  </TableCell>
                  <TableCell>{membershipBadge(u.membership_status)}</TableCell>
                  <TableCell>
                    <Badge
                      className={`border-0 ${
                        u.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-gray-500">
                    {new Date(u.created_at).toLocaleDateString('en-BD', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isPending && pendingId === u.id}
                      onClick={() => toggleActive(u)}
                    >
                      {u.is_active ? (
                        <>
                          <UserX className="mr-1 h-4 w-4" /> Deactivate
                        </>
                      ) : (
                        <>
                          <UserCheck className="mr-1 h-4 w-4" /> Activate
                        </>
                      )}
                    </Button>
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
