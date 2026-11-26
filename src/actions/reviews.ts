'use server';

import { createClient } from '@/lib/supabase/server';
import { getCurrentUserRole, getUser } from '@/lib/auth';
import {
  createReviewSchema,
  moderateReviewSchema,
} from '@/lib/validations/review';
import { revalidatePath } from 'next/cache';
import { logAdminAction } from '@/actions/audit';
import { ADMIN_ACTIONS } from '@/lib/constants/admin-actions';
import type { Review } from '@/types';
import { z } from 'zod';
import { consume, RATE_LIMITS } from '@/lib/rate-limit';

// ─── Public: Get approved reviews ─────────────────────────────────────────────

export async function getApprovedReviews(): Promise<Review[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('reviews')
    .select(
      `
      id,
      rating,
      review_text,
      status,
      created_at,
      user_id,
      profile:profiles!user_id (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .eq('status', 'APPROVED')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Review[];
}

// ─── Public: Get approved reviews for homepage ────────────────────────────────

export async function getPublicReviews(limit = 6): Promise<Review[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('reviews')
    .select(
      `
      id,
      rating,
      review_text,
      status,
      created_at,
      user_id,
      profile:profiles!user_id (
        id,
        full_name,
        avatar_url
      )
    `
    )
    .eq('status', 'APPROVED')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as Review[];
}

// ─── User: Get my reviews ─────────────────────────────────────────────────────

export async function getMyReviews() {
  const supabase = await createClient();
  const user = await getUser();

  if (!user) return { data: null, error: 'Not authenticated' };

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) return { data: null, error: error.message };
  return { data: data as Review[], error: null };
}

// ─── User: Submit a review ────────────────────────────────────────────────────

export async function submitReview(
  formData: FormData | { rating?: number | null; review_text: string }
) {
  const supabase = await createClient();
  const user = await getUser();

  if (!user)
    return {
      success: false,
      error: 'You must be signed in to submit a review.',
    };

  // Rate limit
  const rl = consume(`submit-review:${user.id}`, RATE_LIMITS.reviewSubmit);
  if (!rl.allowed) {
    return {
      success: false,
      error: `Too many submissions. Try again in ${Math.ceil(rl.retryMs / 1000)}s.`,
    };
  }

  // Parse input
  const rawData =
    formData instanceof FormData
      ? {
          rating: formData.get('rating')
            ? Number(formData.get('rating'))
            : null,
          review_text: formData.get('review_text') as string,
        }
      : formData;

  // Validate
  const parsed = createReviewSchema.safeParse(rawData);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Validation failed';
    return { success: false, error: firstError };
  }

  // Insert review — status defaults to PENDING via DB default
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      user_id: user.id,
      rating: parsed.data.rating ?? null,
      review_text: parsed.data.review_text,
      status: 'PENDING',
    })
    .select()
    .single();

  if (error) return { success: false, error: error.message };

  revalidatePath('/reviews');
  revalidatePath('/dashboard');
  revalidatePath('/');

  return { success: true, data: data as Review };
}

// ─── User: Update own pending review ──────────────────────────────────────────

export async function updateMyReview(
  reviewId: string,
  formData: { rating?: number | null; review_text: string }
) {
  const supabase = await createClient();
  const user = await getUser();

  if (!user) return { success: false, error: 'Not authenticated' };

  const parsed = createReviewSchema.safeParse(formData);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Validation failed';
    return { success: false, error: firstError };
  }

  // Only allow updating own PENDING reviews
  const { error } = await supabase
    .from('reviews')
    .update({
      rating: parsed.data.rating ?? null,
      review_text: parsed.data.review_text,
    })
    .eq('id', reviewId)
    .eq('user_id', user.id)
    .eq('status', 'PENDING');

  if (error) return { success: false, error: error.message };

  revalidatePath('/reviews');
  revalidatePath('/dashboard');

  return { success: true };
}

// ─── User: Delete own pending review ──────────────────────────────────────────

export async function deleteMyReview(reviewId: string) {
  const supabase = await createClient();
  const user = await getUser();

  if (!user) return { success: false, error: 'Not authenticated' };

  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)
    .eq('user_id', user.id)
    .eq('status', 'PENDING');

  if (error) return { success: false, error: error.message };

  revalidatePath('/reviews');
  revalidatePath('/dashboard');

  return { success: true };
}

// ─── Admin: Get all reviews (with filters) ────────────────────────────────────

export async function adminGetReviews(filters?: {
  status?: string;
  search?: string;
}) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) return { data: null, error: 'Not authenticated' };

  // Verify admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') return { data: null, error: 'Forbidden' };

  let query = supabase
    .from('reviews')
    .select(
      `
      *,
      profile:profiles!user_id (
        id,
        full_name,
        email,
        avatar_url
      )
    `
    )
    .order('created_at', { ascending: false });

  if (filters?.status && filters.status !== 'ALL') {
    query = query.eq('status', filters.status);
  }

  if (filters?.search) {
    query = query.ilike('review_text', `%${filters.search}%`);
  }

  const { data, error } = await query;
  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

// ─── Admin: Moderate review (approve/reject) ──────────────────────────────────

export async function adminModerateReview(
  reviewId: string,
  status: 'APPROVED' | 'REJECTED',
  moderationNote?: string
) {
  const supabase = await createClient();
  const user = await getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  // Verify admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  const parsed = moderateReviewSchema.safeParse({
    review_id: reviewId,
    status,
    moderation_note: moderationNote,
  });

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? 'Validation failed';
    return { success: false, error: firstError };
  }

  const { error } = await supabase
    .from('reviews')
    .update({
      status,
      moderated_by: user.id,
      moderated_at: new Date().toISOString(),
      moderation_note: moderationNote ?? null,
    })
    .eq('id', reviewId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin/reviews');
  revalidatePath('/reviews');
  revalidatePath('/');

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.MODERATED_REVIEW,
    'reviews',
    reviewId,
    { status, moderation_note: moderationNote }
  );

  return { success: true };
}

// ─── Admin: Delete review ─────────────────────────────────────────────────────

export async function adminDeleteReview(reviewId: string) {
  const parsed = z.string().uuid('Invalid review id').safeParse(reviewId);
  if (!parsed.success) {
    return { success: false, error: 'Invalid review id' };
  }

  const supabase = await createClient();
  const user = await getUser();
  if (!user) return { success: false, error: 'Not authenticated' };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') return { success: false, error: 'Forbidden' };

  const { error } = await supabase.from('reviews').delete().eq('id', reviewId);

  if (error) return { success: false, error: error.message };

  revalidatePath('/admin/reviews');
  revalidatePath('/reviews');
  revalidatePath('/');

  await logAdminAction(
    user.id,
    ADMIN_ACTIONS.DELETED_REVIEW,
    'reviews',
    reviewId
  );

  return { success: true };
}
