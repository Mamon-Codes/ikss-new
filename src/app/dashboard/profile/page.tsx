import Link from 'next/link';
import { getUserProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  User,
  Mail,
  Shield,
  Calendar,
  Briefcase,
  IdCard,
  Phone,
  Award,
  ArrowRight,
} from 'lucide-react';

// Read-only server query that joins the current user's membership
// application + member record (if any). All access is mediated by
// Row Level Security; this query simply uses the anon-key client
// authenticated as the user, so the user can ONLY see their own data.
async function getMyMembershipSnapshot() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [applicationRes, memberRes] = await Promise.all([
    supabase
      .from('membership_applications')
      .select(
        'id, reference_id, status, department, registration_number, phone, why_join, skills, learning_interests, created_at, reviewed_at, admin_note'
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('members')
      .select('membership_status, joined_at, suspended_at, left_at')
      .eq('user_id', user.id)
      .maybeSingle(),
  ]);

  return {
    application: applicationRes.data,
    member: memberRes.data,
  };
}

const memberStatusConfig: Record<
  string,
  { label: string; color: string; description: string }
> = {
  ACTIVE: {
    label: 'Active member',
    color: 'bg-green-100 text-green-800',
    description: 'Your membership is active.',
  },
  SUSPENDED: {
    label: 'Suspended',
    color: 'bg-yellow-100 text-yellow-800',
    description:
      'Your membership is temporarily suspended by an administrator.',
  },
  LEFT: {
    label: 'Left',
    color: 'bg-gray-100 text-gray-600',
    description: 'You are no longer an active member.',
  },
};

export default async function ProfilePage() {
  const profile = await getUserProfile();

  if (!profile) {
    return (
      <div className="text-muted-foreground text-sm">
        Profile not found. Please try logging in again.
      </div>
    );
  }

  const membership = await getMyMembershipSnapshot();
  const application = membership?.application ?? null;
  const member = membership?.member ?? null;
  const memberStatusKey = member?.membership_status ?? null;
  const memberStatus = memberStatusKey
    ? (memberStatusConfig[memberStatusKey] ?? {
        label: memberStatusKey,
        color: 'bg-gray-100 text-gray-700',
        description: '',
      })
    : null;

  const initials = (profile.full_name || profile.email)
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const applicationFields: {
    label: string;
    value: string | null | undefined;
  }[] = application
    ? [
        { label: 'Department', value: application.department },
        {
          label: 'Registration No',
          value: application.registration_number,
        },
        { label: 'Phone', value: application.phone },
        {
          label: 'Application Reference',
          value: application.reference_id,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Your personal information and membership details.
        </p>
      </div>

      {/* Account card (Google-derived) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarImage
                src={profile.avatar_url || ''}
                alt={profile.full_name || 'User'}
              />
              <AvatarFallback className="bg-primary-muted text-primary text-lg font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-xl">
                {profile.full_name || 'No name set'}
              </CardTitle>
              <CardDescription>{profile.email}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <User className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Full Name</p>
                <p className="text-sm font-medium">
                  {profile.full_name || 'Not set'}
                </p>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Mail className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Email</p>
                <p className="truncate text-sm font-medium">{profile.email}</p>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Shield className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Role</p>
                <Badge variant="outline">{profile.role}</Badge>
              </div>
            </div>

            <div className="border-border flex items-center gap-3 rounded-lg border p-3">
              <Calendar className="text-muted-foreground h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-xs">Account Created</p>
                <p className="text-sm font-medium">
                  {new Date(profile.created_at).toLocaleDateString('en-BD', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-3">
            <p className="text-xs text-blue-700">
              <strong>Note:</strong> Your name, email and avatar are synced from
              your Google account. To update them, change your Google account
              settings.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Membership card — only rendered when the user has interacted with the
          membership system (application submitted OR member record exists) */}
      {(application || member) && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Award className="text-primary h-5 w-5" />
              <div>
                <CardTitle>Membership Information</CardTitle>
                <CardDescription>
                  Details from your IKSS membership application and member
                  record.
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {memberStatus && (
              <div className="flex flex-wrap items-center gap-3">
                <Badge
                  className={`${memberStatus.color} border-0 px-3 py-1 text-sm`}
                >
                  {memberStatus.label}
                </Badge>
                {memberStatus.description && (
                  <span className="text-muted-foreground text-sm">
                    {memberStatus.description}
                  </span>
                )}
              </div>
            )}

            {member?.joined_at && (
              <div className="border-border flex items-center gap-3 rounded-lg border p-3">
                <Calendar className="text-muted-foreground h-5 w-5" />
                <div>
                  <p className="text-muted-foreground text-xs">Member Since</p>
                  <p className="text-sm font-medium">
                    {new Date(member.joined_at).toLocaleDateString('en-BD', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            )}

            {applicationFields.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-gray-500 uppercase">
                  Application Details
                </p>
                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {applicationFields.map(({ label, value }) => (
                    <div
                      key={label}
                      className="border-border flex items-center gap-3 rounded-lg border p-3"
                    >
                      {label === 'Department' ? (
                        <Briefcase className="text-muted-foreground h-5 w-5" />
                      ) : label === 'Registration No' ? (
                        <IdCard className="text-muted-foreground h-5 w-5" />
                      ) : label === 'Phone' ? (
                        <Phone className="text-muted-foreground h-5 w-5" />
                      ) : (
                        <User className="text-muted-foreground h-5 w-5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-muted-foreground text-xs">{label}</p>
                        <p className="truncate text-sm font-medium">
                          {value || '—'}
                        </p>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {application?.status && (
              <div className="border-border flex items-center gap-3 rounded-lg border p-3">
                <Shield className="text-muted-foreground h-5 w-5" />
                <div>
                  <p className="text-muted-foreground text-xs">
                    Application Status
                  </p>
                  <p className="text-sm font-medium">{application.status}</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/dashboard/membership"
                className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-flex items-center gap-1 rounded-lg px-4 py-2 text-sm font-semibold transition-colors"
              >
                View membership status <ArrowRight className="h-4 w-4" />
              </Link>
              {application && (
                <Link
                  href="/dashboard/payments"
                  className="border-border hover:bg-primary/5 inline-flex items-center gap-1 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors"
                >
                  View payments
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
