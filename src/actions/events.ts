'use server';

import { createClient } from '@/lib/supabase/server';
import { getCurrentUserRole, getUser } from '@/lib/auth';
import { slugify } from '@/lib/utils';
import { eventFormSchema } from '@/lib/validations/event';
import { revalidatePath } from 'next/cache';
import { logAdminAction } from '@/actions/audit';
import { ADMIN_ACTIONS } from '@/lib/constants/admin-actions';
import type { Event, EventMaterial, EventType } from '@/types';
import { z } from 'zod';

type EventFilters = {
  event_type?: EventType | null;
  search?: string | null;
  status?: 'upcoming' | 'past' | 'all';
  sort?: 'date_desc' | 'date_asc' | 'title';
};

// ─── Public Queries ────────────────────────────────────────

export async function getPublishedEvents(
  filters?: EventFilters
): Promise<Event[]> {
  const supabase = await createClient();
  let query = supabase.from('events').select('*').eq('published', true);

  if (filters?.event_type) {
    query = query.eq('event_type', filters.event_type);
  }

  if (filters?.status === 'upcoming') {
    query = query.gte('start_at', new Date().toISOString());
  } else if (filters?.status === 'past') {
    query = query.lt('start_at', new Date().toISOString());
  }

  if (filters?.search) {
    query = query.ilike('title', `%${filters.search}%`);
  }

  if (filters?.sort === 'date_asc') {
    query = query.order('start_at', { ascending: true });
  } else if (filters?.sort === 'title') {
    query = query.order('title', { ascending: true });
  } else {
    query = query.order('start_at', { ascending: false });
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);
  return (data ?? []) as Event[];
}

export async function getUpcomingEvents(limit = 3): Promise<Event[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('published', true)
    .or(`start_at.gte.${now},start_at.is.null`)
    .order('start_at', { ascending: true, nullsFirst: true })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []) as Event[];
}

export async function getEventBySlug(slug: string): Promise<Event | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('slug', slug)
    .single();

  if (error) return null;
  return data as Event;
}

export async function getEventMaterials(
  eventId: string
): Promise<EventMaterial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('event_materials')
    .select('*')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as EventMaterial[];
}

// ─── Admin Queries ─────────────────────────────────────────

export async function getAllEvents(): Promise<Event[]> {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('start_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as Event[];
}

export async function getEventById(id: string): Promise<Event | null> {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('id', id)
    .single();

  if (error) return null;
  return data as Event;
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
    let query = supabase.from('events').select('id').eq('slug', slug);

    if (excludeId) {
      query = query.neq('id', excludeId);
    }

    const { data } = await query.single();

    if (!data) break;
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export async function createEvent(formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();

  const rawData = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    event_type: formData.get('event_type') as string as EventType,
    cover_image: formData.get('cover_image') as string,
    location: formData.get('location') as string,
    start_at: formData.get('start_at') as string,
    end_at: formData.get('end_at') as string,
    registration_required: formData.get('registration_required') === 'true',
    registration_url: formData.get('registration_url') as string,
    published: formData.get('published') === 'true',
  };

  const parsed = eventFormSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: 'Validation failed. Please check your inputs.' };
  }

  const slug = await generateUniqueSlug(parsed.data.title);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from('events')
    .insert({
      title: parsed.data.title,
      slug,
      description: parsed.data.description,
      event_type: parsed.data.event_type,
      cover_image: parsed.data.cover_image || null,
      location: parsed.data.location || null,
      start_at: parsed.data.start_at || null,
      end_at: parsed.data.end_at || null,
      registration_required: parsed.data.registration_required,
      registration_url: parsed.data.registration_url || null,
      published: parsed.data.published,
      created_by: user?.id || null,
    })
    .select('id')
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.CREATED_EVENT,
    'events',
    data?.id
  );
  return { success: true };
}

export async function updateEvent(id: string, formData: FormData) {
  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();

  const rawData = {
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    event_type: formData.get('event_type') as string as EventType,
    cover_image: formData.get('cover_image') as string,
    location: formData.get('location') as string,
    start_at: formData.get('start_at') as string,
    end_at: formData.get('end_at') as string,
    registration_required: formData.get('registration_required') === 'true',
    registration_url: formData.get('registration_url') as string,
    published: formData.get('published') === 'true',
  };

  const parsed = eventFormSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: 'Validation failed. Please check your inputs.' };
  }

  const slug = await generateUniqueSlug(parsed.data.title, id);

  const supabase = await createClient();
  const { error } = await supabase
    .from('events')
    .update({
      title: parsed.data.title,
      slug,
      description: parsed.data.description,
      event_type: parsed.data.event_type,
      cover_image: parsed.data.cover_image || null,
      location: parsed.data.location || null,
      start_at: parsed.data.start_at || null,
      end_at: parsed.data.end_at || null,
      registration_required: parsed.data.registration_required,
      registration_url: parsed.data.registration_url || null,
      published: parsed.data.published,
      updated_by: user?.id || null,
    })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath(`/events/${slug}`);
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.UPDATED_EVENT,
    'events',
    id
  );
  return { success: true };
}

export async function deleteEvent(id: string) {
  const idParsed = z.string().uuid('Invalid event id').safeParse(id);
  if (!idParsed.success) return { error: 'Invalid event id' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();
  const supabase = await createClient();
  const { error } = await supabase.from('events').delete().eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');
  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.DELETED_EVENT,
    'events',
    id
  );
  return { success: true };
}

export async function toggleEventPublished(id: string, published: boolean) {
  const parsed = z
    .object({ id: z.string().uuid(), published: z.boolean() })
    .safeParse({ id, published });
  if (!parsed.success) return { error: 'Invalid input' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { error } = await supabase
    .from('events')
    .update({ published })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/events');
  revalidatePath('/');

  await logAdminAction(
    (await getUser())?.id ?? '',
    ADMIN_ACTIONS.TOGGLED_EVENT_PUBLISHED,
    'events',
    id,
    { published }
  );
  return { success: true };
}

// ─── Material Mutations ────────────────────────────────────

export async function addEventMaterial(eventId: string, formData: FormData) {
  const eventIdParsed = z.string().uuid('Invalid event id').safeParse(eventId);
  if (!eventIdParsed.success) return { error: 'Invalid event id' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const user = await getUser();

  const title = formData.get('title') as string;
  const file_url = formData.get('file_url') as string;
  const file_type = (formData.get('file_type') as string) || null;
  const file_size_raw = formData.get('file_size');
  const file_size =
    file_size_raw && !Number.isNaN(Number(file_size_raw))
      ? Number(file_size_raw)
      : null;

  if (!title || !file_url) {
    return { error: 'Title and file URL are required.' };
  }

  const supabase = await createClient();
  const { data: created, error } = await supabase
    .from('event_materials')
    .insert({
      event_id: eventId,
      title,
      file_url,
      file_type,
      file_size,
      uploaded_by: user?.id || null,
    })
    .select('id')
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/events/`);
  revalidatePath('/admin/events');

  await logAdminAction(
    user?.id ?? '',
    ADMIN_ACTIONS.CREATED_EVENT_MATERIAL,
    'event_materials',
    created?.id,
    { event_id: eventId, title }
  );
  return { success: true };
}

export async function deleteEventMaterial(id: string) {
  const parsed = z.string().uuid('Invalid material id').safeParse(id);
  if (!parsed.success) return { error: 'Invalid material id' };

  const role = await getCurrentUserRole();
  if (role !== 'ADMIN') throw new Error('Unauthorized');

  const supabase = await createClient();
  const { error } = await supabase
    .from('event_materials')
    .delete()
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/admin/events');
  revalidatePath('/events/');

  await logAdminAction(
    (await getUser())?.id ?? '',
    ADMIN_ACTIONS.DELETED_EVENT_MATERIAL,
    'event_materials',
    id
  );
  return { success: true };
}
