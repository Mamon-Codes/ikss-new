'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { createEvent, updateEvent } from '@/actions/events';
import { ImageURLHelper } from '@/components/admin/image-url-helper';
import type { Event } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type EventFormProps = {
  event?: Event;
};

type FormState = {
  error?: string;
  success?: boolean;
} | null;

async function handleCreate(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const result = await createEvent(formData);
  if ('error' in result && result.error) {
    return { error: result.error };
  }
  return { success: true };
}

const eventTypeOptions = [
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'SEASONAL', label: 'Seasonal' },
  { value: 'SPECIAL', label: 'Special' },
  { value: 'WORKSHOP', label: 'Workshop' },
  { value: 'DAWAH', label: 'Dawah' },
  { value: 'SOCIAL', label: 'Social' },
  { value: 'OTHER', label: 'Other' },
];

export function EventForm({ event }: EventFormProps) {
  const isEditing = !!event;

  const boundUpdate = async (
    _prevState: FormState,
    formData: FormData
  ): Promise<FormState> => {
    if (!event) return { error: 'No event to update' };
    const result = await updateEvent(event.id, formData);
    if ('error' in result && result.error) {
      return { error: result.error };
    }
    return { success: true };
  };

  const [state, formAction, isPending] = useActionState(
    isEditing ? boundUpdate : handleCreate,
    null
  );

  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      router.push('/admin/events');
    }
  }, [state?.success, router]);

  function handleRegistrationToggle(checked: boolean) {
    const hiddenInput = document.getElementById(
      'registration_required_hidden'
    ) as HTMLInputElement;
    if (hiddenInput) hiddenInput.value = String(checked);
  }

  function handlePublishedToggle(checked: boolean) {
    const hiddenInput = document.getElementById(
      'published_hidden'
    ) as HTMLInputElement;
    if (hiddenInput) hiddenInput.value = String(checked);
  }

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </div>
      )}

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          name="title"
          required
          defaultValue={event?.title ?? ''}
          placeholder="e.g., Weekly Quran Study Circle"
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          name="description"
          rows={8}
          required
          defaultValue={event?.description ?? ''}
          placeholder="Describe the event in detail..."
        />
      </div>

      {/* Event Type */}
      <div className="space-y-2">
        <Label htmlFor="event_type">Event Type *</Label>
        <select
          id="event_type"
          name="event_type"
          required
          defaultValue={event?.event_type ?? 'WEEKLY'}
          className="border-border bg-surface focus:border-primary focus:ring-primary/20 w-full rounded-lg border px-3 py-2 text-sm focus:ring-2 focus:outline-none"
        >
          {eventTypeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Cover Image */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="cover_image">Cover Image URL</Label>
          <ImageURLHelper />
        </div>
        <Input
          id="cover_image"
          name="cover_image"
          defaultValue={event?.cover_image ?? ''}
          placeholder="https://example.com/image.jpg"
        />
      </div>

      {/* Location */}
      <div className="space-y-2">
        <Label htmlFor="location">Location</Label>
        <Input
          id="location"
          name="location"
          defaultValue={event?.location ?? ''}
          placeholder="e.g., SUST Central Mosque"
        />
      </div>

      {/* Start Date/Time */}
      <div className="space-y-2">
        <Label htmlFor="start_at">Start Date & Time</Label>
        <Input
          id="start_at"
          name="start_at"
          type="datetime-local"
          defaultValue={event?.start_at?.slice(0, 16) ?? ''}
        />
      </div>

      {/* End Date/Time */}
      <div className="space-y-2">
        <Label htmlFor="end_at">End Date & Time</Label>
        <Input
          id="end_at"
          name="end_at"
          type="datetime-local"
          defaultValue={event?.end_at?.slice(0, 16) ?? ''}
        />
      </div>

      {/* Registration Required */}
      <div className="flex items-center gap-3">
        <Switch
          id="registration_required_toggle"
          defaultChecked={event?.registration_required ?? false}
          onCheckedChange={handleRegistrationToggle}
        />
        <input
          type="hidden"
          id="registration_required_hidden"
          name="registration_required"
          defaultValue={String(event?.registration_required ?? false)}
        />
        <Label
          htmlFor="registration_required_toggle"
          className="cursor-pointer"
        >
          Registration Required
        </Label>
      </div>

      {/* Registration URL */}
      <div className="space-y-2">
        <Label htmlFor="registration_url">Registration URL</Label>
        <Input
          id="registration_url"
          name="registration_url"
          defaultValue={event?.registration_url ?? ''}
          placeholder="https://forms.google.com/..."
        />
      </div>

      {/* Published Toggle */}
      <div className="flex items-center gap-3">
        <Switch
          id="published_toggle"
          defaultChecked={event?.published ?? false}
          onCheckedChange={handlePublishedToggle}
        />
        <input
          type="hidden"
          id="published_hidden"
          name="published"
          defaultValue={String(event?.published ?? false)}
        />
        <Label htmlFor="published_toggle" className="cursor-pointer">
          Published
        </Label>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t pt-6">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Saving...'
            : isEditing
              ? 'Update Event'
              : 'Create Event'}
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin/events">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
