import { createClient } from '@/lib/supabase/server';
import { Profile } from '@/types';

export async function getSession() {
  const supabase = await createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
}

export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function getUserProfile(): Promise<Profile | null> {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return profile as Profile | null;
}

export async function getCurrentUserRole(): Promise<'USER' | 'ADMIN' | null> {
  const profile = await getUserProfile();
  if (!profile || !profile.is_active) return null;
  return profile.role;
}
