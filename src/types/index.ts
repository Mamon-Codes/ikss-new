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

export type EventType =
  | 'WEEKLY'
  | 'MONTHLY'
  | 'SEASONAL'
  | 'SPECIAL'
  | 'WORKSHOP'
  | 'DAWAH'
  | 'SOCIAL'
  | 'OTHER';

export interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  event_type: EventType;
  cover_image: string | null;
  location: string | null;
  start_at: string | null;
  end_at: string | null;
  registration_required: boolean;
  registration_url: string | null;
  published: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventMaterial {
  id: string;
  event_id: string;
  title: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_by: string | null;
  created_at: string;
}
