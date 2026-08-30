import Link from 'next/link';
import { Calendar, MapPin, Clock } from 'lucide-react';
import type { Event } from '@/types';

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
    weekday: 'short',
    year: 'numeric',
    month: 'short',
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

export function EventCard({ event }: { event: Event }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group border-border bg-surface hover:border-primary/30 flex flex-col overflow-hidden rounded-xl border transition-all hover:shadow-lg"
      style={{
        transitionDuration: 'var(--duration-normal)',
        transitionTimingFunction: 'var(--ease-standard)',
      }}
    >
      {event.cover_image && (
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={event.cover_image}
            alt={event.title}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
            loading="lazy"
            style={{
              transitionDuration: 'var(--duration-slow)',
              transitionTimingFunction: 'var(--ease-standard)',
            }}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="bg-primary-muted text-primary rounded-full px-2.5 py-0.5 text-xs font-medium">
            {eventTypeLabels[event.event_type] || event.event_type}
          </span>
          {event.registration_required && (
            <span className="bg-accent-muted text-accent-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">
              Registration Required
            </span>
          )}
        </div>
        <h3 className="font-display text-foreground group-hover:text-primary text-lg font-semibold">
          {event.title}
        </h3>
        <div className="mt-3 space-y-1.5">
          <div className="text-foreground-muted flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 shrink-0" />
            <span>{formatEventDate(event.start_at, event.end_at)}</span>
          </div>
          {event.start_at && (
            <div className="text-foreground-muted flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{formatEventTime(event.start_at)}</span>
            </div>
          )}
          {event.location && (
            <div className="text-foreground-muted flex items-center gap-2 text-sm">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{event.location}</span>
            </div>
          )}
        </div>
        {event.description && (
          <p className="text-foreground-muted mt-3 line-clamp-2 text-sm leading-relaxed">
            {event.description}
          </p>
        )}
        <span className="text-primary mt-4 inline-flex items-center text-sm font-medium">
          View Details
          <svg
            className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </span>
      </div>
    </Link>
  );
}
