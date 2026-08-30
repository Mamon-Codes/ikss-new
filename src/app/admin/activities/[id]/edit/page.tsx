import { getActivityById } from '@/actions/activities';
import { ActivityForm } from '@/components/admin/activity-form';
import { Separator } from '@/components/ui/separator';
import { notFound } from 'next/navigation';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditActivityPage({ params }: Props) {
  const { id } = await params;
  const activity = await getActivityById(id);

  if (!activity) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Edit Activity</h1>
        <p className="text-muted-foreground text-sm">
          Update &ldquo;{activity.title}&rdquo;
        </p>
      </div>
      <Separator />
      <ActivityForm activity={activity} />
    </div>
  );
}
