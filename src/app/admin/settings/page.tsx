import { getMembershipSettings } from '@/actions/membership';
import { SettingsForm } from '@/components/admin/settings-form';

export const metadata = { title: 'Admin — Settings' };

export default async function AdminSettingsPage() {
  const { data: settings } = await getMembershipSettings();

  if (!settings) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Could not load membership settings.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm">
          Configure membership fee, currency and official payment numbers.
        </p>
      </div>

      <SettingsForm settings={settings} />
    </div>
  );
}
