import { getPublishedEvents } from '@/actions/events';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { EventCard } from '@/components/event-card';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import type { EventType } from '@/types';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Events — IKSS of SUST',
  description: 'Discover upcoming and past events organized by IKSS of SUST.',
};

type SearchParams = Promise<{
  type?: string;
  search?: string;
  status?: string;
  sort?: string;
}>;

const eventTypes: { value: EventType | 'all'; label: string }[] = [
  { value: 'all', label: 'All Types' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
  { value: 'SEASONAL', label: 'Seasonal' },
  { value: 'SPECIAL', label: 'Special' },
  { value: 'WORKSHOP', label: 'Workshop' },
  { value: 'DAWAH', label: 'Dawah' },
  { value: 'SOCIAL', label: 'Social' },
  { value: 'OTHER', label: 'Other' },
];

const statusOptions = [
  { value: 'all', label: 'All Events' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

const sortOptions = [
  { value: 'date_desc', label: 'Newest First' },
  { value: 'date_asc', label: 'Oldest First' },
  { value: 'title', label: 'Title (A-Z)' },
];

export default async function EventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const eventType =
    params.type && params.type !== 'all'
      ? (params.type.toUpperCase() as EventType)
      : null;
  const search = params.search || null;
  const status =
    params.status === 'upcoming' || params.status === 'past'
      ? params.status
      : 'all';
  const sort =
    params.sort === 'date_asc' || params.sort === 'title'
      ? params.sort
      : 'date_desc';

  const events = await getPublishedEvents({
    event_type: eventType,
    search,
    status,
    sort,
  });

  function buildUrl(updates: {
    type?: string;
    status?: string;
    search?: string;
    sort?: string;
  }) {
    const sp = new URLSearchParams();
    sp.set('type', updates.type ?? eventType ?? 'all');
    sp.set('status', updates.status ?? status);
    sp.set('search', updates.search ?? search ?? '');
    sp.set('sort', updates.sort ?? sort);
    return `/events?${sp.toString()}`;
  }

  function buildClearUrl() {
    const sp = new URLSearchParams();
    sp.set('search', search ?? '');
    return `/events?${sp.toString()}`;
  }

  const activeFilters = (eventType ? 1 : 0) + (status !== 'all' ? 1 : 0);

  const activeStatusLabel =
    statusOptions.find((s) => s.value === status)?.label ?? '';
  const activeTypeLabel =
    eventTypes.find((t) => t.value === eventType)?.label ?? '';

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-10 text-center">
          <h1 className="font-display text-foreground text-4xl font-bold tracking-tight sm:text-5xl">
            Events
          </h1>
          <p className="text-foreground-muted mt-4 text-lg">
            Discover upcoming and past events organized by IKSS.
          </p>
        </div>

        {/* Search */}
        <form action="/events" method="GET" className="relative mb-4">
          <Search className="text-foreground-muted absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2" />
          <input
            type="text"
            name="search"
            placeholder="Search events..."
            defaultValue={search || ''}
            className="border-border bg-surface text-foreground placeholder:text-foreground-muted focus:border-primary focus:ring-primary/20 w-full rounded-xl border py-3 pr-4 pl-10 text-sm focus:ring-2 focus:outline-none"
          />
          <input type="hidden" name="type" value={eventType || 'all'} />
          <input type="hidden" name="status" value={status} />
          <input type="hidden" name="sort" value={sort} />
        </form>

        {/* Mobile Filter Bar */}
        <div className="mb-6 lg:hidden">
          <div className="flex items-center gap-2">
            {/* Quick Status Filters - Horizontal Scroll */}
            <div className="flex flex-1 gap-2 overflow-x-auto pb-1">
              {statusOptions.map((opt) => (
                <a
                  key={opt.value}
                  href={buildUrl({ status: opt.value })}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                    status === opt.value
                      ? 'bg-primary text-foreground-on-primary'
                      : 'bg-surface-muted text-foreground-muted hover:bg-primary-muted hover:text-primary'
                  }`}
                >
                  {opt.label}
                </a>
              ))}
            </div>
            {/* More Filters Button */}
            <a
              href="#mobile-filters"
              className="bg-surface text-foreground border-border relative shrink-0 rounded-full border p-2.5"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilters > 0 && (
                <span className="bg-primary text-foreground-on-primary absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full text-[10px]">
                  {activeFilters}
                </span>
              )}
            </a>
          </div>

          {/* Active Filter Chips */}
          {activeFilters > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-foreground-muted text-xs">Active:</span>
              {status !== 'all' && (
                <a
                  href={buildUrl({ status: 'all' })}
                  className="bg-primary-muted text-primary inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
                >
                  {activeStatusLabel}
                  <X className="h-3 w-3" />
                </a>
              )}
              {eventType && (
                <a
                  href={buildUrl({ type: 'all' })}
                  className="bg-primary-muted text-primary inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
                >
                  {activeTypeLabel}
                  <X className="h-3 w-3" />
                </a>
              )}
              <a
                href={buildClearUrl()}
                className="text-foreground-muted hover:text-foreground text-xs underline"
              >
                Clear all
              </a>
            </div>
          )}
        </div>

        {/* Mobile Filter Modal */}
        <div
          id="mobile-filters"
          className="fixed inset-0 z-50 hidden target:block lg:hidden"
        >
          {/* Backdrop */}
          <a
            href="#"
            className="bg-overlay absolute inset-0"
            aria-label="Close filters"
          />
          {/* Bottom Sheet */}
          <div className="bg-surface absolute right-0 bottom-0 left-0 max-h-[80vh] rounded-t-2xl">
            {/* Handle */}
            <div className="flex justify-center py-3">
              <div className="bg-border h-1 w-10 rounded-full" />
            </div>
            {/* Header */}
            <div className="border-border flex items-center justify-between border-b px-6 pb-4">
              <h2 className="text-foreground text-lg font-semibold">Filters</h2>
              <a
                href="#"
                className="text-foreground-muted hover:text-foreground rounded-lg p-1"
              >
                <X className="h-5 w-5" />
              </a>
            </div>
            {/* Filter Content */}
            <div className="overflow-y-auto p-6 pb-8">
              <FilterContent
                buildUrl={buildUrl}
                eventType={eventType}
                status={status}
                sort={sort}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block lg:w-64 lg:shrink-0">
            <div className="border-border bg-surface sticky top-20 space-y-6 rounded-xl border p-6">
              <FilterContent
                buildUrl={buildUrl}
                eventType={eventType}
                status={status}
                sort={sort}
              />
            </div>
          </aside>

          {/* Events Grid */}
          <div className="flex-1">
            {/* Results count */}
            <p className="text-foreground-muted mb-4 text-sm">
              {events.length === 0
                ? 'No events found'
                : `${events.length} event${events.length !== 1 ? 's' : ''} found`}
            </p>

            {events.length === 0 ? (
              <div className="border-border bg-surface-muted rounded-xl border px-8 py-16 text-center">
                <p className="text-foreground-muted">
                  No events found. Check back soon for upcoming events!
                </p>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {events.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function FilterContent({
  buildUrl,
  eventType,
  status,
  sort,
}: {
  buildUrl: (updates: {
    type?: string;
    status?: string;
    search?: string;
    sort?: string;
  }) => string;
  eventType: EventType | null;
  status: string;
  sort: string;
}) {
  return (
    <div className="space-y-6">
      {/* When */}
      <div>
        <h3 className="text-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
          When
        </h3>
        <div className="space-y-1">
          {statusOptions.map((opt) => (
            <a
              key={opt.value}
              href={buildUrl({ status: opt.value })}
              className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                status === opt.value
                  ? 'bg-primary-muted text-primary font-medium'
                  : 'text-foreground-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              {opt.label}
            </a>
          ))}
        </div>
      </div>

      {/* Event Type */}
      <div>
        <h3 className="text-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
          Event Type
        </h3>
        <div className="space-y-1">
          {eventTypes.map((type) => (
            <a
              key={type.value}
              href={buildUrl({ type: type.value })}
              className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                (eventType === null && type.value === 'all') ||
                eventType === type.value
                  ? 'bg-primary-muted text-primary font-medium'
                  : 'text-foreground-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              {type.label}
            </a>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <h3 className="text-foreground mb-3 text-xs font-semibold tracking-wider uppercase">
          Sort By
        </h3>
        <div className="space-y-1">
          {sortOptions.map((opt) => (
            <a
              key={opt.value}
              href={buildUrl({ sort: opt.value })}
              className={`block rounded-lg px-3 py-2.5 text-sm transition-colors ${
                sort === opt.value
                  ? 'bg-primary-muted text-primary font-medium'
                  : 'text-foreground-muted hover:bg-surface-muted hover:text-foreground'
              }`}
            >
              {opt.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
