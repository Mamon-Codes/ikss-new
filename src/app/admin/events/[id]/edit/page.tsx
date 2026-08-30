import { getEventById } from '@/actions/events';
import { EventForm } from '@/components/admin/event-form';
import { EventMaterials } from '@/components/admin/event-materials';
import { notFound } from 'next/navigation';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditEventPage({ params }: Props) {
  const { id } = await params;
  const event = await getEventById(id);

  if (!event) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-foreground text-2xl font-bold tracking-tight">
          Edit Event
        </h1>
        <p className="text-foreground-muted text-sm">
          Update the details for &ldquo;{event.title}&rdquo;.
        </p>
      </div>

      <EventForm event={event} />

      <div className="border-border border-t pt-6">
        <h2 className="text-foreground mb-4 text-lg font-semibold">
          Event Materials
        </h2>
        <EventMaterials eventId={event.id} />
      </div>
    </div>
  );
}
