'use server';

import { createClient } from '@/lib/supabase/server';

/**
 * Records an important admin action to admin_audit_logs.
 *
 * The caller is responsible for having already verified the acting user is an
 * ADMIN (the RLS policy on admin_audit_logs also enforces auth.uid() = admin_id
 * AND is_admin()). We accept adminId to avoid a redundant auth lookup.
 *
 * Failures are swallowed (logged to console) so audit logging never breaks the
 * primary mutation.
 */
export async function logAdminAction(
  adminId: string,
  action: string,
  targetType?: string,
  targetId?: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  try {
    const supabase = await createClient();
    await supabase.from('admin_audit_logs').insert({
      admin_id: adminId,
      action,
      target_type: targetType ?? null,
      target_id: targetId ?? null,
      metadata: metadata ?? null,
    });
  } catch (err) {
    console.error('[audit] failed to log admin action', action, err);
  }
}
