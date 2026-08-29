export type UserRole = 'USER' | 'ADMIN';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  icon: string | null;
  cover_image: string | null;
  display_order: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}
