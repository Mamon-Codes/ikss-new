import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { getMyApplication, getMembershipSettings } from '@/actions/membership';
import { ApplicationStatusCard } from '@/components/membership/application-status-card';
import { MembershipForm } from '@/components/membership/membership-form';

export const metadata = {
  title: 'Join IKSS | Membership Application',
  description:
    'Apply for membership in the Islamic Knowledge and Skill Society.',
};

export default async function JoinPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Auth gate: redirect to login if not signed in
  if (!user) {
    redirect('/login?next=/join');
  }

  // Check if user already has an application
  const { data: existingApplication } = await getMyApplication();

  // Get membership fee from settings
  const { data: settings } = await getMembershipSettings();
  const membershipFee = settings?.membership_fee ?? 100;
  const currency = settings?.currency ?? 'BDT';

  // If user already applied, show status page instead of form
  if (existingApplication) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 py-12">
        <div className="mx-auto max-w-2xl px-4">
          <ApplicationStatusCard application={existingApplication} />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 py-12">
      <div className="mx-auto max-w-3xl px-4">
        {/* Header */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Join IKSS</h1>
          <p className="mt-2 text-gray-600">
            Complete the form below to apply for membership. Your application
            and payment will be reviewed together.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-1 text-sm font-medium text-green-800">
            Membership Fee: {currency} {membershipFee}
          </div>
        </div>

        <MembershipForm
          membershipFee={membershipFee}
          currency={currency}
          userEmail={user.email ?? ''}
        />
      </div>
    </main>
  );
}
