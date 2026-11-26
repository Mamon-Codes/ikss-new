'use server';

import { createClient } from '@/lib/supabase/server';
import { getCurrentUserRole, getUser } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { activityFormSchema } from '@/lib/validations/activity';
import { revalidatePath } from 'next/cache';
import { logAdminAction } from '@/actions/audit';
import { ADMIN_ACTIONS } from '@/lib/constants/admin-actions';
import type { Activity } from '@/types';
import { z } from 'zod';

// ─── Public Queries ────────────────────────────────────────

export async function getPublishedActivities(): Promise<Activity[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('published', true)
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Activity[];
}

export async function getActivityBySlug(
  slug: string
): Promise<Activity | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data as Activity;
}

// ─── Admin Queries ─────────────────────────────────────────

export async function getAllActivities(): Promise<Activity[]> {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) throw new Error(error.message);
  return (data ?? []) as Activity[];
}

export async function getActivityById(id: string): Promise<Activity | null> {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activities')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data as Activity;
}

// ─── Admin Mutations ───────────────────────────────────────

async function generateUniqueSlug(
  title: string,
  excludeId?: string
): Promise<string> {
  const supabase = await createClient();
  const baseSlug = slugify(title);
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const query = supabase.from('activities').select('id').eq('slug', slug);

    if (excludeId) {
      query.neq('id', excludeId);
    }

    const { data } = await query.single();

    if (!data) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export async function createActivity(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();
  const rawData = {
    title: formData.get('title') as string,
    short_description: formData.get('short_description') as string,
    description: formData.get('description') as string,
    icon: formData.get('icon') as string,
    cover_image: formData.get('cover_image') as string,
    display_order: Number(formData.get('display_order') ?? 0),
    published: formData.get('published') === 'true',
  };

  const parsed = activityFormSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: 'Validation failed. Please check your inputs.' };
  }

  const slug = await generateUniqueSlug(parsed.data.title);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('activities')
    .insert({
      title: parsed.data.title,
      slug,
      short_description: parsed.data.short_description || null,
      description: parsed.data.description || null,
      icon: parsed.data.icon || null,
      cover_image: parsed.data.cover_image || null,
      display_order: parsed.data.display_order,
      published: parsed.data.published,
    })
    .select('id')
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/activities');
  revalidatePath('/activities');
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.CREATED_ACTIVITY,
    'activities',
    data?.id
  );
  return { success: true };
}

export async function updateActivity(id: string, formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();
  const rawData = {
    title: formData.get('title') as string,
    short_description: formData.get('short_description') as string,
    description: formData.get('description') as string,
    icon: formData.get('icon') as string,
    cover_image: formData.get('cover_image') as string,
    display_order: Number(formData.get('display_order') ?? 0),
    published: formData.get('published') === 'true',
  };

  const parsed = activityFormSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: 'Validation failed. Please check your inputs.' };
  }

  const slug = await generateUniqueSlug(parsed.data.title, id);

  const supabase = await createClient();
  const { error } = await supabase
    .from('activities')
    .update({
      title: parsed.data.title,
      slug,
      short_description: parsed.data.short_description || null,
      description: parsed.data.description || null,
      icon: parsed.data.icon || null,
      cover_image: parsed.data.cover_image || null,
      display_order: parsed.data.display_order,
      published: parsed.data.published,
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/activities');
  revalidatePath('/activities');
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.UPDATED_ACTIVITY,
    'activities',
    id
  );
  return { success: true };
}

export async function deleteActivity(id: string) {
  const idParsed = z.string().uuid('Invalid activity id').safeParse(id);
  if (!idParsed.success) return { error: 'Invalid activity id' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();
  const supabase = await createClient();
  const { error } = await supabase.from('activities').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/activities');
  revalidatePath('/activities');
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.DELETED_ACTIVITY,
    'activities',
    id
  );
  return { success: true };
}

export async function toggleActivityPublished(id: string, published: boolean) {
  const parsed = z
    .object({ id: z.string().uuid(), published: z.boolean() })
    .safeParse({ id, published });
  if (!parsed.success) return { error: 'Invalid input' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { error } = await supabase
    .from('activities')
    .update({ published })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/activities');
  revalidatePath('/activities');
  revalidatePath('/');

  await logAdminAction(
    (await getUser())?.id ?? '',
    ADMIN_ACTIONS.TOGGLED_ACTIVITY_PUBLISHED,
    'activities',
    id,
    { published }
  );
  return { success: true };
}

export async function reorderActivities(
  orderedIds: { id: string; display_order: number }[]
) {
  const schema = z.array(
    z.object({
      id: z.string().uuid(),
      display_order: z.number().int().nonnegative(),
    })
  );
  const parsed = schema.safeParse(orderedIds);
  if (!parsed.success) return { error: 'Invalid input' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();

  for (const item of parsed.data) {
    const { error } = await supabase
      .from('activities')
      .update({ display_order: item.display_order })
      .eq('id', item.id);

    if (error) {
      return { error: error.message };
    }
  }

  revalidatePath('/admin/activities');
  revalidatePath('/activities');
  revalidatePath('/');

  await logAdminAction(
    (await getUser())?.id ?? '',
    ADMIN_ACTIONS.REORDERED_ACTIVITIES,
    'activities',
    undefined,
    { count: parsed.data.length }
  );
  return { success: true };
}
