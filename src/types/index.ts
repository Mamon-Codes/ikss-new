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

// ==========================================
// MEMBERSHIP
// ==========================================

export type ApplicationStatus =
  | 'SUBMITTED'
  | 'PAYMENT_PENDING'
  | 'PAYMENT_VERIFIED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'CANCELLED';

export type PaymentMethod = 'BKASH' | 'NAGAD' | 'ROCKET' | 'CASH';

export type PaymentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type MembershipStatus = 'ACTIVE' | 'SUSPENDED' | 'LEFT';

export interface MembershipApplication {
  id: string;
  reference_id: string;
  user_id: string;
  full_name: string;
  department: string;
  registration_number: string;
  phone: string;
  email: string;
  skills: string | null;
  learning_interests: string | null;
  why_join: string | null;
  status: ApplicationStatus;
  admin_note: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipPayment {
  id: string;
  application_id: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  transaction_id: string | null;
  sender_phone: string | null;
  cash_received_by: string | null;
  cash_note: string | null;
  status: PaymentStatus;
  verified_by: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface MembershipSettings {
  id: string;
  membership_fee: number;
  currency: string;
  is_active: boolean;
  payment_numbers: Record<string, string> | null;
  updated_by: string | null;
  updated_at: string;
}

export interface Member {
  id: string;
  user_id: string;
  application_id: string | null;
  membership_status: MembershipStatus;
  joined_at: string;
  suspended_at: string | null;
  left_at: string | null;
  created_at: string;
  updated_at: string;
}

// Combined type for admin view
export interface ApplicationWithPayment extends MembershipApplication {
  payment: MembershipPayment | null;
  profile: Pick<Profile, 'id' | 'full_name' | 'email' | 'avatar_url'> | null;
}

export interface Review {
  id: string;
  user_id: string;
  rating: number | null;
  review_text: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  moderated_by: string | null;
  moderated_at: string | null;
  moderation_note: string | null;
  created_at: string;
  updated_at: string;
}
