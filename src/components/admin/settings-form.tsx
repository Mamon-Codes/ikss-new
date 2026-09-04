'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { updateMembershipSettings } from '@/actions/admin';
import type { MembershipSettings } from '@/types';

interface SettingsFormProps {
  settings: MembershipSettings;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const router = useRouter();
  const [fee, setFee] = useState(String(settings.membership_fee));
  const [currency, setCurrency] = useState(settings.currency);
  const [bkash, setBkash] = useState(settings.payment_numbers?.BKASH ?? '');
  const [nagad, setNagad] = useState(settings.payment_numbers?.NAGAD ?? '');
  const [rocket, setRocket] = useState(settings.payment_numbers?.ROCKET ?? '');
  const [message, setMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    const parsedFee = Number(fee);
    if (Number.isNaN(parsedFee) || parsedFee < 0) {
      setMessage({
        type: 'error',
        text: 'Fee must be a valid non-negative number.',
      });
      return;
    }

    const payment_numbers: Record<string, string> = {};
    if (bkash.trim()) payment_numbers.BKASH = bkash.trim();
    if (nagad.trim()) payment_numbers.NAGAD = nagad.trim();
    if (rocket.trim()) payment_numbers.ROCKET = rocket.trim();

    startTransition(async () => {
      const res = await updateMembershipSettings({
        membership_fee: parsedFee,
        currency: currency.trim().toUpperCase() || 'BDT',
        payment_numbers,
      });
      if (res.success) {
        setMessage({ type: 'success', text: 'Settings saved successfully.' });
        router.refresh();
      } else {
        setMessage({
          type: 'error',
          text: res.error ?? 'Failed to save settings.',
        });
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Membership Fee</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="fee">Membership Fee</Label>
            <Input
              id="fee"
              type="number"
              min={0}
              step="0.01"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="currency">Currency</Label>
            <Input
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="BDT"
              maxLength={10}
              required
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Official Payment Numbers</CardTitle>
          <p className="text-muted-foreground text-sm">
            Shown to users during checkout. Never hardcode in UI components.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="bkash">bKash Number</Label>
            <Input
              id="bkash"
              value={bkash}
              onChange={(e) => setBkash(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nagad">Nagad Number</Label>
            <Input
              id="nagad"
              value={nagad}
              onChange={(e) => setNagad(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="rocket">Rocket Number</Label>
            <Input
              id="rocket"
              value={rocket}
              onChange={(e) => setRocket(e.target.value)}
              placeholder="01XXXXXXXXX"
            />
          </div>
        </CardContent>
      </Card>

      {message && (
        <div
          className={`rounded-lg px-4 py-3 text-sm ${
            message.type === 'success'
              ? 'border border-green-200 bg-green-50 text-green-700'
              : 'border border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </div>
      )}

      <Button
        type="submit"
        className="bg-green-700 hover:bg-green-800"
        disabled={isPending}
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving…
          </>
        ) : (
          <>
            <Save className="mr-2 h-4 w-4" /> Save Settings
          </>
        )}
      </Button>
    </form>
  );
}
