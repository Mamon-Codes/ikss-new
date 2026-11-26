'use server';

import { createClient } from '@/lib/supabase/server';
import { fullApplicationSchema } from '@/lib/validations/membership';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { logAdminAction } from '@/actions/audit';
import { ADMIN_ACTIONS } from '@/lib/constants/admin-actions';
import { consume, RATE_LIMITS } from '@/lib/rate-limit';

// ─── Helper ──────────────────────────────────────────────────────────────────

function generateReferenceId(): string {
  const prefix = 'IKSS';
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${year}-${random}`;
}

// ─── User: Check existing application ────────────────────────────────────────

export async function getMyApplication() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('membership_applications')
    .select(`*, payment:membership_payments(*)`)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── User: Get application status (for dashboard) ─────────────────────────────

export async function getUserApplicationStatus() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { data: null, error: 'Not authenticated' };

  const [applicationResult, memberResult] = await Promise.all([
    supabase
      .from('membership_applications')
      .select('id, status, reference_id, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('members')
      .select('id, membership_status')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  if (applicationResult.error) {
    return { data: null, error: applicationResult.error.message };
  }
  if (memberResult.error) {
    return { data: null, error: memberResult.error.message };
  }

  const isMember =
    !!memberResult.data && memberResult.data.membership_status === 'ACTIVE';

  return {
    data: {
      isMember,
      applications: applicationResult.data ? [applicationResult.data] : [],
    },
    error: null,
  };
}

// ─── User: Get membership settings ───────────────────────────────────────────

export async function getMembershipSettings() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('membership_settings')
    .select('*')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── User: Submit application (all steps at once) ────────────────────────────

export async function submitMembershipApplication(
  formData: z.infer<typeof fullApplicationSchema>
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user)
    return { success: false, error: 'You must be signed in to apply.' };

  // Rate limit
  const rl = consume(
    `submit-membership:${user.id}`,
    RATE_LIMITS.membershipSubmit
  );
  if (!rl.allowed) {
    return {
      success: false,
      error: `Too many submissions. Try again in ${Math.ceil(rl.retryMs / 1000)}s.`,
    };
  }

  // Validate
  const parsed = fullApplicationSchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Validation failed';
    return { success: false, error: firstError };
  }

  // Check for existing active application
  const { data: existing } = await supabase
    .from('membership_applications')
    .select('id, status')
    .eq('user_id', user.id)
    .not('status', 'in', '("REJECTED","CANCELLED")')
    .limit(1)
    .maybeSingle();

  if (existing) {
    return {
      success: false,
      error:
        'You already have an active application. Please check your application status.',
    };
  }

  const {
    full_name,
    department,
    registration_number,
    phone,
    email,
    skills,
    learning_interests,
    why_join,
    payment_method,
    transaction_id,
    sender_phone,
    cash_received_by,
    cash_note,
  } = parsed.data;

  const reference_id = generateReferenceId();

  // Get membership fee
  const { data: settings } = await supabase
    .from('membership_settings')
    .select('membership_fee, currency')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle();

  const amount = settings?.membership_fee ?? 100;
  const currency = settings?.currency ?? 'BDT';

  // Insert application
  const { data: application, error: appError } = await supabase
    .from('membership_applications')
    .insert({
      reference_id,
      user_id: user.id,
      full_name,
      department,
      registration_number,
      phone,
      email,
      skills: skills ?? null,
      learning_interests: learning_interests ?? null,
      why_join: why_join ?? null,
      status: 'SUBMITTED',
    })
    .select()
    .single();

  if (appError) return { success: false, error: appError.message };

  // Insert payment record
  const { error: payError } = await supabase
    .from('membership_payments')
    .insert({
      application_id: application.id,
      amount,
      currency,
      payment_method,
      transaction_id: transaction_id ?? null,
      sender_phone: sender_phone ?? null,
      cash_received_by: cash_received_by ?? null,
      cash_note: cash_note ?? null,
      status: 'PENDING',
    });

  if (payError) {
    // Rollback application
    await supabase
      .from('membership_applications')
      .delete()
      .eq('id', application.id);
    return { success: false, error: payError.message };
  }

  // Update application status to PAYMENT_PENDING
  await supabase
    .from('membership_applications')
    .update({ status: 'PAYMENT_PENDING' })
    .eq('id', application.id);

  revalidatePath('/join');
  revalidatePath('/dashboard');

  return { success: true, reference_id, application_id: application.id };
}

// ─── Admin: List all applications ────────────────────────────────────────────

export async function adminGetApplications(filters?: {
  status?: string;
  search?: string;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'Not authenticated' };

  // Verify admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') return { data: null, error: 'Forbidden' };

  let query = supabase
    .from('membership_applications')
    .select(
      `*, payment:membership_payments(*), profile:profiles!user_id(id,full_name,email,avatar_url)`
    )
    .order('created_at', { ascending: false });

  if (filters?.status && filters.status !== 'ALL') {
    query = query.eq('status', filters.status);
  }

  if (filters?.search) {
    query = query.or(
      `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%,reference_id.ilike.%${filters.search}%`
    );
  }

  const { data, error } = await query;
  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── Admin: Get single application ───────────────────────────────────────────

export async function adminGetApplication(applicationId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { data: null, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') return { data: null, error: 'Forbidden' };

  const { data, error } = await supabase
    .from('membership_applications')
    .select(
      `*, payment:membership_payments(*), profile:profiles!user_id(id,full_name,email,avatar_url)`
    )
    .eq('id', applicationId)
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── Admin: Verify payment ───────────────────────────────────────────────────

export async function adminVerifyPayment(paymentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  const { data: payment, error: fetchError } = await supabase
    .from('membership_payments')
    .select('id, application_id, status')
    .eq('id', paymentId)
    .single();

  if (fetchError || !payment)
    return { success: false, error: 'Payment not found' };
  if (payment.status === 'VERIFIED')
    return { success: false, error: 'Payment already verified' };

  const { error } = await supabase
    .from('membership_payments')
    .update({
      status: 'VERIFIED',
      verified_by: user.id,
      verified_at: new Date().toISOString(),
      rejection_reason: null,
    })
    .eq('id', paymentId);

  if (error) return { success: false, error: error.message };

  // Update application status
  await supabase
    .from('membership_applications')
    .update({ status: 'PAYMENT_VERIFIED' })
    .eq('id', payment.application_id);

  revalidatePath('/admin/membership');
  revalidatePath(`/admin/membership/${payment.application_id}`);

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.VERIFIED_PAYMENT,
    'membership_payments',
    paymentId,
    { application_id: payment.application_id }
  );

  return { success: true };
}

// ─── Admin: Reject payment ───────────────────────────────────────────────────

export async function adminRejectPayment(
  paymentId: string,
  rejectionReason: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  if (!rejectionReason?.trim()) {
    return { success: false, error: 'Rejection reason is required' };
  }

  const { data: payment, error: fetchError } = await supabase
    .from('membership_payments')
    .select('id, application_id')
    .eq('id', paymentId)
    .single();

  if (fetchError || !payment)
    return { success: false, error: 'Payment not found' };

  const { error } = await supabase
    .from('membership_payments')
    .update({
      status: 'REJECTED',
      rejection_reason: rejectionReason,
      verified_by: user.id,
      verified_at: new Date().toISOString(),
    })
    .eq('id', paymentId);

  if (error) return { success: false, error: error.message };

  await supabase
    .from('membership_applications')
    .update({ status: 'UNDER_REVIEW' })
    .eq('id', payment.application_id);

  revalidatePath('/admin/membership');
  revalidatePath(`/admin/membership/${payment.application_id}`);

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.REJECTED_PAYMENT,
    'membership_payments',
    paymentId,
    {
      application_id: payment.application_id,
      rejection_reason: rejectionReason,
    }
  );

  return { success: true };
}

// ─── Admin: Approve application ──────────────────────────────────────────────

export async function adminApproveApplication(
  applicationId: string,
  adminNote?: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  // CRITICAL: Only allow approval when payment is verified
  const { data: application } = await supabase
    .from('membership_applications')
    .select(`*, payment:membership_payments(status)`)
    .eq('id', applicationId)
    .single();

  if (!application) return { success: false, error: 'Application not found' };

  const payment = Array.isArray(application.payment)
    ? application.payment[0]
    : application.payment;

  if (!payment || payment.status !== 'VERIFIED') {
    return {
      success: false,
      error: 'Cannot approve application: payment has not been verified yet.',
    };
  }

  if (application.status === 'APPROVED') {
    return { success: false, error: 'Application is already approved.' };
  }

  // Approve the application
  const { error: appError } = await supabase
    .from('membership_applications')
    .update({
      status: 'APPROVED',
      admin_note: adminNote ?? null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', applicationId);

  if (appError) return { success: false, error: appError.message };

  // Create member record
  const { error: memberError } = await supabase.from('members').insert({
    user_id: application.user_id,
    application_id: applicationId,
    membership_status: 'ACTIVE',
    joined_at: new Date().toISOString(),
  });

  if (memberError) {
    // Don't rollback; might be duplicate
    console.error(
      'Member record error (possibly duplicate):',
      memberError.message
    );
  }

  revalidatePath('/admin/membership');
  revalidatePath(`/admin/membership/${applicationId}`);
  revalidatePath('/dashboard');

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.APPROVED_APPLICATION,
    'membership_applications',
    applicationId,
    { member_created: true }
  );

  return { success: true };
}

// ─── Admin: Reject application ───────────────────────────────────────────────

export async function adminRejectApplication(
  applicationId: string,
  adminNote: string
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();
  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  if (!adminNote?.trim())
    return { success: false, error: 'Admin note is required when rejecting' };

  const { error } = await supabase
    .from('membership_applications')
    .update({
      status: 'REJECTED',
      admin_note: adminNote,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', applicationId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin/membership');
  revalidatePath(`/admin/membership/${applicationId}`);

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.REJECTED_APPLICATION,
    'membership_applications',
    applicationId,
    { admin_note: adminNote }
  );

  return { success: true };
}
