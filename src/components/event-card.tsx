'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Calendar, MapPin, Clock, ImageOff } from 'lucide-react';
import { useState } from 'react';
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

const eventTypeColors: Record<string, string> = {
  WEEKLY: 'bg-emerald-100 text-emerald-700',
  MONTHLY: 'bg-blue-100 text-blue-700',
  SEASONAL: 'bg-amber-100 text-amber-700',
  SPECIAL: 'bg-purple-100 text-purple-700',
  WORKSHOP: 'bg-rose-100 text-rose-700',
  DAHWAH: 'bg-teal-100 text-teal-700',
  SOCIAL: 'bg-orange-100 text-orange-700',
  OTHER: 'bg-gray-100 text-gray-700',
};

function formatEventDate(startAt: string | null, endAt: string | null): string {
  if (!startAt) return 'Date TBA';

  const start = new Date(startAt);
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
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

function EventImage({ src, alt }: { src: string; alt: string }) {
  const [error, setError] = useState(false);

  if (error) {
    return (
      <div className="bg-surface-muted flex h-full w-full flex-col items-center justify-center gap-2">
        <ImageOff className="text-foreground-muted h-8 w-8" />
        <span className="text-foreground-muted text-xs">Image unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      className="h-full w-full object-cover transition-transform group-hover:scale-105"
      loading="lazy"
      onError={() => setError(true)}
      style={{
        transitionDuration: 'var(--duration-slow)',
        transitionTimingFunction: 'var(--ease-standard)',
      }}
      width={800}
      height={450}
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      quality={85}
      priority={false}
    />
  );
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
      {/* Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {event.cover_image ? (
          <EventImage src={event.cover_image} alt={event.title} />
        ) : (
          <div className="bg-primary-muted/30 flex h-full w-full flex-col items-center justify-center gap-2">
            <Calendar className="text-primary/40 h-10 w-10" />
            <span className="text-primary/60 text-xs font-medium">
              No cover image
            </span>
          </div>
        )}
        {/* Type badge overlay */}
        <div className="absolute top-3 left-3">
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
              eventTypeColors[event.event_type] || 'bg-gray-100 text-gray-700'
            }`}
          >
            {eventTypeLabels[event.event_type] || event.event_type}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-foreground group-hover:text-primary text-lg leading-snug font-semibold">
          {event.title}
        </h3>

        <div className="mt-3 space-y-2">
          <div className="text-foreground-muted flex items-center gap-2 text-sm">
            <Calendar className="text-primary/70 h-4 w-4 shrink-0" />
            <span>{formatEventDate(event.start_at, event.end_at)}</span>
          </div>
          {event.start_at && (
            <div className="text-foreground-muted flex items-center gap-2 text-sm">
              <Clock className="text-primary/70 h-4 w-4 shrink-0" />
              <span>{formatEventTime(event.start_at)}</span>
            </div>
          )}
          {event.location && (
            <div className="text-foreground-muted flex items-center gap-2 text-sm">
              <MapPin className="text-primary/70 h-4 w-4 shrink-0" />
              <span className="truncate">{event.location}</span>
            </div>
          )}
        </div>

        {event.description && (
          <p className="text-foreground-muted mt-3 line-clamp-2 text-sm leading-relaxed">
            {event.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-4">
          {event.registration_required && (
            <span className="bg-accent-muted text-accent-foreground rounded-full px-2.5 py-1 text-xs font-medium">
              Registration Required
            </span>
          )}
          <span className="text-primary group-hover:text-primary-hover inline-flex items-center gap-1 text-sm font-medium">
            View Details
            <svg
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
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
      </div>
    </Link>
  );
}
