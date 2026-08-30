import { getAllEvents } from '@/actions/events';
import { EventTable } from '@/components/admin/event-table';
import Link from 'next/link';
import { Plus } from 'lucide-react';

export default async function AdminEventsPage() {
  const events = await getAllEvents();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-foreground text-2xl font-bold tracking-tight">
            Events
          </h1>
          <p className="text-foreground-muted text-sm">
            Manage your organization&apos;s events.
          </p>
        </div>
        <Link
          href="/admin/events/new"
          className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add Event
        </Link>
      </div>

      <EventTable events={events} />
    </div>
  );
}
