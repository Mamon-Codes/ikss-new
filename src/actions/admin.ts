'use server';

import { createClient } from '@/lib/supabase/server';
import { getCurrentUserRole, getUser } from '@/lib/auth';
import { revalidatePath } from 'next/cache';
import { logAdminAction } from '@/actions/audit';
import { ADMIN_ACTIONS } from '@/lib/constants/admin-actions';
import { z } from 'zod';

// ─── Shared admin guard ──────────────────────────────────────────────────────

async function requireAdmin() {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Forbidden');
  const user = await getUser();
  if (!user) throw new Error('Not authenticated');
  return user;
}

// Raw shapes returned by Supabase (joins included)
interface RawProfileRow {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: 'USER' | 'ADMIN';
  is_active: boolean;
  created_at: string;
  member:
    { membership_status: string }[] | { membership_status: string } | null;
}

interface RawMemberRow {
  id: string;
  user_id: string;
  membership_status: 'ACTIVE' | 'SUSPENDED' | 'LEFT';
  joined_at: string;
  suspended_at: string | null;
  profile: { full_name: string | null; email: string } | null;
  application: { department: string | null } | null;
}

interface RawPaymentRow {
  id: string;
  application_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  transaction_id: string | null;
  sender_phone: string | null;
  cash_received_by: string | null;
  cash_note: string | null;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  created_at: string;
  application: {
    reference_id: string | null;
    full_name: string | null;
    email: string | null;
  } | null;
}

interface RawAuditRow {
  id: string;
  admin_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  admin: { full_name: string | null } | null;
}

// ─── Overview / Statistics ────────────────────────────────────────────────────

export interface AdminStats {
  totalUsers: number;
  totalMembers: number;
  pendingApplications: number;
  pendingPayments: number;
  upcomingEvents: number;
  pendingReviews: number;
  totalEvents: number;
  publishedEvents: number;
  membersByDepartment: { department: string; count: number }[];
  membershipGrowth: { month: string; count: number }[];
}

export async function getAdminStats(): Promise<AdminStats> {
  await requireAdmin();
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [
    usersRes,
    membersRes,
    appsRes,
    paymentsRes,
    eventsRes,
    reviewsRes,
    approvedAppsRes,
    membersGrowthRes,
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase
      .from('members')
      .select('id', { count: 'exact', head: true })
      .eq('membership_status', 'ACTIVE'),
    supabase
      .from('membership_applications')
      .select('id', { count: 'exact', head: true })
      .not('status', 'in', '("APPROVED","REJECTED","CANCELLED")'),
    supabase
      .from('membership_payments')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'PENDING'),
    supabase
      .from('events')
      .select('id, published', { count: 'exact' })
      .gte('start_at', now),
    supabase
      .from('reviews')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'PENDING'),
    supabase
      .from('membership_applications')
      .select('department')
      .eq('status', 'APPROVED'),
    supabase
      .from('members')
      .select('joined_at')
      .eq('membership_status', 'ACTIVE'),
  ]);

  const totalUsers = usersRes.count ?? 0;
  const totalMembers = membersRes.count ?? 0;
  const pendingApplications = appsRes.count ?? 0;
  const pendingPayments = paymentsRes.count ?? 0;
  const pendingReviews = reviewsRes.count ?? 0;

  const eventsRows = (eventsRes.data ?? []) as { published: boolean }[];
  const totalEvents = eventsRes.count ?? 0;
  const publishedEvents = eventsRows.filter((e) => e.published).length;
  const upcomingEvents = eventsRows.length;

  // Members by department (aggregate approved applications in JS)
  const deptMap = new Map<string, number>();
  for (const row of (approvedAppsRes.data ?? []) as { department: string }[]) {
    const d = row.department?.trim() || 'Unspecified';
    deptMap.set(d, (deptMap.get(d) ?? 0) + 1);
  }
  const membersByDepartment = Array.from(deptMap.entries())
    .map(([department, count]) => ({ department, count }))
    .sort((a, b) => b.count - a.count);

  // Membership growth (last 6 months)
  const growthMap = new Map<string, number>();
  for (const row of (membersGrowthRes.data ?? []) as { joined_at: string }[]) {
    if (!row.joined_at) continue;
    const d = new Date(row.joined_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    growthMap.set(key, (growthMap.get(key) ?? 0) + 1);
  }
  const membershipGrowth = Array.from(growthMap.entries())
    .map(([month, count]) => ({ month, count }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  return {
    totalUsers,
    totalMembers,
    pendingApplications,
    pendingPayments,
    upcomingEvents,
    pendingReviews,
    totalEvents,
    publishedEvents,
    membersByDepartment,
    membershipGrowth,
  };
}

// ─── Users ───────────────────────────────────────────────────────────────────

export interface AdminUserRow {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: 'USER' | 'ADMIN';
  is_active: boolean;
  created_at: string;
  membership_status: string | null;
}

export async function getAdminUsers(filters?: {
  search?: string;
  status?: string;
}): Promise<{ data: AdminUserRow[] | null; error: string | null }> {
  try {
    await requireAdmin();
  } catch {
    return { data: null, error: 'Forbidden' };
  }

  const supabase = await createClient();
  let query = supabase
    .from('profiles')
    .select('*, member:members(membership_status)')
    .order('created_at', { ascending: false });

  if (filters?.status === 'active') query = query.eq('is_active', true);
  if (filters?.status === 'inactive') query = query.eq('is_active', false);

  if (filters?.search) {
    query = query.or(
      `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) return { data: null, error: error.message };

  let rows = ((data ?? []) as RawProfileRow[]).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    avatar_url: p.avatar_url,
    role: p.role,
    is_active: p.is_active,
    created_at: p.created_at,
    membership_status: Array.isArray(p.member)
      ? (p.member[0]?.membership_status ?? null)
      : (p.member?.membership_status ?? null),
  }));

  // Membership filter (applied in JS since it depends on the joined member)
  if (filters?.status === 'member') {
    rows = rows.filter((r) => r.membership_status === 'ACTIVE');
  } else if (filters?.status === 'non-member') {
    rows = rows.filter((r) => !r.membership_status);
  }

  return { data: rows, error: null };
}

const toggleUserSchema = z.object({
  userId: z.string().uuid(),
  isActive: z.boolean(),
});

export async function adminToggleUserActive(userId: string, isActive: boolean) {
  const parsed = toggleUserSchema.safeParse({ userId, isActive });
  if (!parsed.success) return { success: false, error: 'Invalid input' };

  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return { success: false, error: 'Forbidden' };
  }

  // Prevent self-lockout
  if (admin.id === userId && !isActive) {
    return { success: false, error: 'You cannot deactivate your own account.' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('profiles')
    .update({ is_active: isActive })
    .eq('id', userId);

  if (error) return { success: false, error: error.message };

  await logAdminAction(
    admin.id,
    ADMIN_ACTIONS.TOGGLED_USER_ACTIVE,
    'profiles',
    userId,
    { is_active: isActive }
  );

  revalidatePath('/admin/users');
  return { success: true };
}

// ─── Members ─────────────────────────────────────────────────────────────────

export interface AdminMemberRow {
  id: string;
  user_id: string;
  membership_status: 'ACTIVE' | 'SUSPENDED' | 'LEFT';
  joined_at: string;
  suspended_at: string | null;
  full_name: string | null;
  email: string;
  department: string | null;
}

export async function getAdminMembers(filters?: {
  search?: string;
  status?: string;
}): Promise<{ data: AdminMemberRow[] | null; error: string | null }> {
  try {
    await requireAdmin();
  } catch {
    return { data: null, error: 'Forbidden' };
  }

  const supabase = await createClient();
  let query = supabase
    .from('members')
    .select(
      '*, profile:profiles!user_id(id, full_name, email), application:membership_applications!members_application_id_fkey(department)'
    )
    .order('joined_at', { ascending: false });

  if (filters?.status && filters.status !== 'ALL') {
    query = query.eq('membership_status', filters.status);
  }

  const { data, error } = await query;
  if (error) return { data: null, error: error.message };

  let rows = ((data ?? []) as RawMemberRow[]).map((m) => ({
    id: m.id,
    user_id: m.user_id,
    membership_status: m.membership_status,
    joined_at: m.joined_at,
    suspended_at: m.suspended_at,
    full_name: m.profile?.full_name ?? null,
    email: m.profile?.email ?? '',
    department: m.application?.department ?? null,
  }));

  if (filters?.search) {
    const s = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.full_name?.toLowerCase().includes(s) ||
        r.email.toLowerCase().includes(s) ||
        r.department?.toLowerCase().includes(s)
    );
  }

  return { data: rows, error: null };
}

export async function adminSuspendMember(memberId: string) {
  const parsed = z.string().uuid('Invalid member id').safeParse(memberId);
  if (!parsed.success) {
    return { success: false, error: 'Invalid member id' };
  }

  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return { success: false, error: 'Forbidden' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('members')
    .update({
      membership_status: 'SUSPENDED',
      suspended_at: new Date().toISOString(),
    })
    .eq('id', memberId);

  if (error) return { success: false, error: error.message };

  await logAdminAction(
    admin.id,
    ADMIN_ACTIONS.SUSPENDED_MEMBER,
    'members',
    memberId
  );
  revalidatePath('/admin/members');
  return { success: true };
}

export async function adminRestoreMember(memberId: string) {
  const parsed = z.string().uuid('Invalid member id').safeParse(memberId);
  if (!parsed.success) {
    return { success: false, error: 'Invalid member id' };
  }

  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return { success: false, error: 'Forbidden' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('members')
    .update({ membership_status: 'ACTIVE', suspended_at: null })
    .eq('id', memberId);

  if (error) return { success: false, error: error.message };

  await logAdminAction(
    admin.id,
    ADMIN_ACTIONS.RESTORED_MEMBER,
    'members',
    memberId
  );
  revalidatePath('/admin/members');
  return { success: true };
}

// ─── Payments ───────────────────────────────────────────────────────────────

export interface AdminPaymentRow {
  id: string;
  application_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  transaction_id: string | null;
  sender_phone: string | null;
  cash_received_by: string | null;
  cash_note: string | null;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  created_at: string;
  reference_id: string;
  applicant_name: string;
  email: string;
}

export async function adminGetPayments(filters?: {
  status?: string;
  method?: string;
  search?: string;
}): Promise<{ data: AdminPaymentRow[] | null; error: string | null }> {
  try {
    await requireAdmin();
  } catch {
    return { data: null, error: 'Forbidden' };
  }

  const supabase = await createClient();
  let query = supabase
    .from('membership_payments')
    .select(
      '*, application:membership_applications!application_id(reference_id, full_name, email)'
    )
    .order('created_at', { ascending: false });

  if (filters?.status && filters.status !== 'ALL') {
    query = query.eq('status', filters.status);
  }
  if (filters?.method && filters.method !== 'ALL') {
    query = query.eq('payment_method', filters.method);
  }

  const { data, error } = await query;
  if (error) return { data: null, error: error.message };

  let rows = ((data ?? []) as RawPaymentRow[]).map((p) => ({
    id: p.id,
    application_id: p.application_id,
    amount: p.amount,
    currency: p.currency,
    payment_method: p.payment_method,
    transaction_id: p.transaction_id,
    sender_phone: p.sender_phone,
    cash_received_by: p.cash_received_by,
    cash_note: p.cash_note,
    status: p.status,
    created_at: p.created_at,
    reference_id: p.application?.reference_id ?? '—',
    applicant_name: p.application?.full_name ?? 'Unknown',
    email: p.application?.email ?? '',
  }));

  if (filters?.search) {
    const s = filters.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.reference_id.toLowerCase().includes(s) ||
        r.applicant_name.toLowerCase().includes(s) ||
        r.email.toLowerCase().includes(s) ||
        r.transaction_id?.toLowerCase().includes(s)
    );
  }

  return { data: rows, error: null };
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────

export interface AdminAuditLogRow {
  id: string;
  admin_id: string;
  action: string;
  target_type: string | null;
  target_id: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  admin_name: string | null;
}

export async function getAdminAuditLogs(limit = 100): Promise<{
  data: AdminAuditLogRow[] | null;
  error: string | null;
}> {
  try {
    await requireAdmin();
  } catch {
    return { data: null, error: 'Forbidden' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('admin_audit_logs')
    .select('*, admin:profiles!admin_id(full_name)')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) return { data: null, error: error.message };

  const rows = ((data ?? []) as RawAuditRow[]).map((l) => ({
    id: l.id,
    admin_id: l.admin_id,
    action: l.action,
    target_type: l.target_type,
    target_id: l.target_id,
    metadata: l.metadata,
    created_at: l.created_at,
    admin_name: l.admin?.full_name ?? null,
  }));

  return { data: rows, error: null };
}

// ─── Settings ────────────────────────────────────────────────────────────────

const settingsSchema = z.object({
  membership_fee: z.number().min(0, 'Fee cannot be negative'),
  currency: z.string().min(1).max(10),
  payment_numbers: z
    .record(z.string(), z.string().max(50))
    .nullable()
    .optional(),
});

export async function updateMembershipSettings(input: {
  membership_fee: number;
  currency: string;
  payment_numbers?: Record<string, string> | null;
}) {
  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Validation failed',
    };
  }

  let admin;
  try {
    admin = await requireAdmin();
  } catch {
    return { success: false, error: 'Forbidden' };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from('membership_settings')
    .update({
      membership_fee: parsed.data.membership_fee,
      currency: parsed.data.currency,
      payment_numbers: parsed.data.payment_numbers ?? null,
      updated_by: admin.id,
    })
    .eq('is_active', true);

  if (error) return { success: false, error: error.message };

  await logAdminAction(
    admin.id,
    ADMIN_ACTIONS.UPDATED_SETTINGS,
    'membership_settings',
    undefined,
    {
      membership_fee: parsed.data.membership_fee,
      currency: parsed.data.currency,
    }
  );

  revalidatePath('/admin/settings');
  revalidatePath('/join');
  return { success: true };
}
