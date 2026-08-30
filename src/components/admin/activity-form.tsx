'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { createActivity, updateActivity } from '@/actions/activities';
import { ImageURLHelper } from '@/components/admin/image-url-helper';
import type { Activity } from '@/types';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

type ActivityFormProps = {
  activity?: Activity;
};

type FormState = {
  error?: string;
  success?: boolean;
} | null;

async function handleCreate(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const result = await createActivity(formData);
  if ('error' in result && result.error) {
    return { error: result.error };
  }
  return { success: true };
}

export function ActivityForm({ activity }: ActivityFormProps) {
  const isEditing = !!activity;

  const boundUpdate = async (
    _prevState: FormState,
    formData: FormData
  ): Promise<FormState> => {
    if (!activity) return { error: 'No activity to update' };
    const result = await updateActivity(activity.id, formData);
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
      router.push('/admin/activities');
    }
  }, [state?.success, router]);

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
          defaultValue={activity?.title ?? ''}
          placeholder="e.g., Quran Study Circle"
        />
      </div>

      {/* Short Description */}
      <div className="space-y-2">
        <Label htmlFor="short_description">Short Description</Label>
        <Textarea
          id="short_description"
          name="short_description"
          rows={2}
          defaultValue={activity?.short_description ?? ''}
          placeholder="Brief one-line summary shown on cards"
        />
      </div>

      {/* Full Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Full Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={8}
          defaultValue={activity?.description ?? ''}
          placeholder="Detailed description shown on the activity page"
        />
      </div>

      {/* Icon */}
      <div className="space-y-2">
        <Label htmlFor="icon">Icon Name</Label>
        <Input
          id="icon"
          name="icon"
          defaultValue={activity?.icon ?? ''}
          placeholder="e.g., BookOpen, Users, Mic, Heart, GraduationCap, Globe, Star"
        />
        <p className="text-muted-foreground text-xs">
          Use a Lucide icon name. Available: BookOpen, Users, Mic, Heart,
          GraduationCap, Globe, Star
        </p>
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
          defaultValue={activity?.cover_image ?? ''}
          placeholder="https://example.com/image.jpg"
        />
      </div>

      {/* Display Order */}
      <div className="space-y-2">
        <Label htmlFor="display_order">Display Order</Label>
        <Input
          id="display_order"
          name="display_order"
          type="number"
          min={0}
          defaultValue={activity?.display_order ?? 0}
        />
        <p className="text-muted-foreground text-xs">
          Lower numbers appear first
        </p>
      </div>

      {/* Published Toggle */}
      <div className="flex items-center gap-3">
        <Switch
          id="published"
          name="published_toggle"
          defaultChecked={activity?.published ?? false}
          onCheckedChange={(checked: boolean) => {
            const hiddenInput = document.getElementById(
              'published_hidden'
            ) as HTMLInputElement;
            if (hiddenInput) hiddenInput.value = String(checked);
          }}
        />
        <input
          type="hidden"
          id="published_hidden"
          name="published"
          defaultValue={String(activity?.published ?? false)}
        />
        <Label htmlFor="published" className="cursor-pointer">
          Published
        </Label>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 border-t pt-6">
        <Button type="submit" disabled={isPending}>
          {isPending
            ? 'Saving...'
            : isEditing
              ? 'Update Activity'
              : 'Create Activity'}
        </Button>
        <Button variant="outline" asChild>
          <Link href="/admin/activities">Cancel</Link>
        </Button>
      </div>
    </form>
  );
}
