import { ActivityForm } from '@/components/admin/activity-form';
import { Separator } from '@/components/ui/separator';

export default function NewActivityPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Create Activity</h1>
        <p className="text-muted-foreground text-sm">
          Add a new activity or program
        </p>
      </div>
      <Separator />
      <ActivityForm />
    </div>
  );
}
