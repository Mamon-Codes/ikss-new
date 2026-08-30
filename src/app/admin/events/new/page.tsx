import { EventForm } from '@/components/admin/event-form';

export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-foreground text-2xl font-bold tracking-tight">
          Create Event
        </h1>
        <p className="text-foreground-muted text-sm">
          Fill in the details to create a new event.
        </p>
      </div>

      <EventForm />
    </div>
  );
}
