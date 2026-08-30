import { getAllActivities } from '@/actions/activities';
import { ActivityTable } from '@/components/admin/activity-table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export default async function AdminActivitiesPage() {
  const activities = await getAllActivities();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Activities</h1>
          <p className="text-muted-foreground text-sm">
            Manage activities and programs
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/activities/new">
            <Plus className="mr-2 h-4 w-4" />
            Add Activity
          </Link>
        </Button>
      </div>

      <ActivityTable activities={activities} />
    </div>
  );
}
