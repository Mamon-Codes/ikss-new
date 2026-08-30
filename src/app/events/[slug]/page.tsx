import {
  getEventBySlug,
  getPublishedEvents,
  getEventMaterials,
} from '@/actions/events';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { EventShare } from '@/components/event-share';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Clock,
  ExternalLink,
  Download,
} from 'lucide-react';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ slug: string }>;
};

const eventTypeLabels: Record<string, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
  SEASONAL: 'Seasonal',
  SPECIAL: 'Special',
  WORKSHOP: 'Workshop',
  DAHWAH: 'Dawah',
  SOCIAL: 'Social',
  OTHER: 'Other',
};

function formatEventDate(startAt: string | null, endAt: string | null): string {
  if (!startAt) return 'Date TBA';

  const start = new Date(startAt);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };

  const startDate = start.toLocaleDateString('en-US', options);

  if (!endAt) return startDate;

  const end = new Date(endAt);
  const endDate = end.toLocaleDateString('en-US', options);

  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth() &&
    start.getDate() === end.getDate()
  ) {
    return startDate;
  }

  return `${startDate} — ${endDate}`;
}

function formatEventTime(startAt: string | null): string {
  if (!startAt) return '';

  const start = new Date(startAt);
  return start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) {
    return { title: 'Event Not Found — IKSS of SUST' };
  }

  return {
    title: `${event.title} — IKSS of SUST`,
    description: event.description.slice(0, 160) || 'IKSS Event',
  };
}

export async function generateStaticParams() {
  try {
    const events = await getPublishedEvents({ status: 'all' });
    return events.map((e) => ({ slug: e.slug }));
  } catch {
    return [];
  }
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event || !event.published) {
    notFound();
  }

  const materials = await getEventMaterials(event.id);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/events"
          className="text-foreground-muted hover:text-primary mb-8 inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>

        {/* Cover Image */}
        {event.cover_image && (
          <div className="border-border mb-8 overflow-hidden rounded-xl border">
            <img
              src={event.cover_image}
              alt={event.title}
              className="h-64 w-full object-cover sm:h-80"
            />
          </div>
        )}

        {/* Event Header */}
        <div className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="bg-primary-muted text-primary rounded-full px-3 py-1 text-xs font-medium">
              {eventTypeLabels[event.event_type] || event.event_type}
            </span>
            {event.registration_required && (
              <span className="bg-accent-muted text-accent-foreground rounded-full px-3 py-1 text-xs font-medium">
                Registration Required
              </span>
            )}
          </div>
          <h1 className="font-display text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
            {event.title}
          </h1>
        </div>

        {/* Event Meta */}
        <div className="border-border bg-surface mb-8 grid gap-4 rounded-xl border p-6 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <Calendar className="text-primary h-5 w-5" />
            <div>
              <p className="text-foreground-muted text-xs">Date</p>
              <p className="text-foreground text-sm font-medium">
                {formatEventDate(event.start_at, event.end_at)}
              </p>
            </div>
          </div>
          {event.start_at && (
            <div className="flex items-center gap-3">
              <Clock className="text-primary h-5 w-5" />
              <div>
                <p className="text-foreground-muted text-xs">Time</p>
                <p className="text-foreground text-sm font-medium">
                  {formatEventTime(event.start_at)}
                </p>
              </div>
            </div>
          )}
          {event.location && (
            <div className="flex items-center gap-3">
              <MapPin className="text-primary h-5 w-5" />
              <div>
                <p className="text-foreground-muted text-xs">Location</p>
                <p className="text-foreground text-sm font-medium">
                  {event.location}
                </p>
              </div>
            </div>
          )}
          {event.registration_required && event.registration_url && (
            <div className="flex items-center gap-3">
              <ExternalLink className="text-primary h-5 w-5" />
              <div>
                <p className="text-foreground-muted text-xs">Registration</p>
                <a
                  href={event.registration_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary text-sm font-medium hover:underline"
                >
                  Register Here
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Description */}
        <div className="mb-8">
          <h2 className="font-display text-foreground mb-4 text-xl font-semibold">
            About This Event
          </h2>
          <div className="prose prose-emerald max-w-none">
            {event.description.split('\n').map((paragraph, i) => (
              <p key={i} className="text-foreground-muted mb-4 leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        {/* Materials */}
        {materials.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-foreground mb-4 text-xl font-semibold">
              Event Materials
            </h2>
            <div className="space-y-2">
              {materials.map((material) => (
                <a
                  key={material.id}
                  href={material.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-border bg-surface hover:border-primary/30 hover:bg-primary-muted/30 flex items-center gap-3 rounded-lg border p-4 transition-colors"
                >
                  <Download className="text-primary h-5 w-5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground truncate text-sm font-medium">
                      {material.title}
                    </p>
                    {material.file_type && (
                      <p className="text-foreground-muted text-xs">
                        {material.file_type}
                        {material.file_size
                          ? ` · ${(material.file_size / 1024).toFixed(1)} KB`
                          : ''}
                      </p>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Share */}
        <div className="border-border bg-surface rounded-xl border p-6">
          <h2 className="font-display text-foreground mb-4 text-xl font-semibold">
            Share This Event
          </h2>
          <EventShare title={event.title} url={`/events/${event.slug}`} />
        </div>
      </main>
      <Footer />
    </>
  );
}
