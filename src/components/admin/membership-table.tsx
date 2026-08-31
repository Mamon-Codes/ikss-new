'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, Search } from 'lucide-react';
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
import type { ApplicationStatus } from '@/types';

interface MembershipTableProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  applications: any[];
  currentStatus: string;
  currentSearch: string;
}

const statusBadge: Record<
  ApplicationStatus,
  { label: string; className: string }
> = {
  SUBMITTED: { label: 'Submitted', className: 'bg-blue-100 text-blue-800' },
  PAYMENT_PENDING: {
    label: 'Payment Pending',
    className: 'bg-yellow-100 text-yellow-800',
  },
  PAYMENT_VERIFIED: {
    label: 'Payment Verified',
    className: 'bg-teal-100 text-teal-800',
  },
  UNDER_REVIEW: {
    label: 'Under Review',
    className: 'bg-purple-100 text-purple-800',
  },
  APPROVED: { label: 'Approved', className: 'bg-green-100 text-green-800' },
  REJECTED: { label: 'Rejected', className: 'bg-red-100 text-red-800' },
  CANCELLED: { label: 'Cancelled', className: 'bg-gray-100 text-gray-600' },
};

const STATUS_FILTERS = [
  'ALL',
  'SUBMITTED',
  'PAYMENT_PENDING',
  'PAYMENT_VERIFIED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
] as const;

const methodLabel: Record<string, string> = {
  BKASH: 'bKash',
  NAGAD: 'Nagad',
  ROCKET: 'Rocket',
  CASH: 'Cash',
};

export function AdminMembershipTable({
  applications,
  currentStatus,
  currentSearch,
}: MembershipTableProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch);

  function applyFilter(status: string) {
    router.push(
      `/admin/membership?status=${status}&search=${encodeURIComponent(search || '')}`
    );
  }

  function applySearch() {
    router.push(
      `/admin/membership?status=${currentStatus}&search=${encodeURIComponent(search || '')}`
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => applyFilter(status)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                currentStatus === status
                  ? 'bg-green-700 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status === 'ALL'
                ? 'All'
                : (statusBadge[status as ApplicationStatus]?.label ?? status)}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, ref..."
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
              <TableHead>Payment</TableHead>
              <TableHead>Method</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {applications.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-10 text-center text-gray-400"
                >
                  No applications found.
                </TableCell>
              </TableRow>
            ) : (
              applications.map((app) => {
                const badge =
                  statusBadge[app.status as ApplicationStatus] ??
                  statusBadge.SUBMITTED;
                const payment = Array.isArray(app.payment)
                  ? app.payment[0]
                  : app.payment;
                const paymentStatus = payment?.status ?? 'NO_PAYMENT';

                return (
                  <TableRow key={app.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-mono text-xs font-semibold">
                      {app.reference_id}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-gray-800">
                        {app.full_name}
                      </div>
                      <div className="text-xs text-gray-500">{app.email}</div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`border-0 text-xs ${
                          paymentStatus === 'VERIFIED'
                            ? 'bg-teal-100 text-teal-800'
                            : paymentStatus === 'REJECTED'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {paymentStatus === 'VERIFIED'
                          ? 'Verified'
                          : paymentStatus === 'REJECTED'
                            ? 'Rejected'
                            : 'Pending'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {payment
                        ? (methodLabel[payment.payment_method] ??
                          payment.payment_method)
                        : '—'}
                    </TableCell>
                    <TableCell>
                      <Badge className={`border-0 ${badge.className}`}>
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-gray-500">
                      {new Date(app.created_at).toLocaleDateString('en-BD', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={`/admin/membership/${app.id}`}
                          className="inline-flex items-center gap-1"
                        >
                          <Eye className="h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
