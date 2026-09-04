import Link from 'next/link';
import { getUpcomingEvents } from '@/actions/events';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';

export default async function DashboardEventsPage() {
  const events = await getUpcomingEvents(10).catch(() => []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Upcoming Events</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Events happening soon that you might be interested in.
        </p>
      </div>

      {events.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center">
            <Calendar className="text-border mx-auto mb-4 h-12 w-12" />
            <h2 className="text-foreground text-lg font-semibold">
              No Upcoming Events
            </h2>
            <p className="text-foreground-muted mt-2 text-sm">
              There are no upcoming events at the moment. Check back soon!
            </p>
            <Link
              href="/events"
              className="text-primary mt-4 inline-flex items-center gap-1 text-sm hover:underline"
            >
              View past events <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {events.map((event) => (
            <Link key={event.id} href={`/events/${event.slug}`}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription className="mt-1 line-clamp-2">
                        {event.description}
                      </CardDescription>
                    </div>
                    <div className="bg-primary-muted text-primary flex h-12 w-12 flex-shrink-0 flex-col items-center justify-center rounded-lg text-center">
                      <span className="text-xs font-bold">
                        {event.start_at
                          ? new Date(event.start_at).toLocaleDateString(
                              'en-BD',
                              {
                                month: 'short',
                              }
                            )
                          : 'TBA'}
                      </span>
                      <span className="text-sm leading-none font-bold">
                        {event.start_at
                          ? new Date(event.start_at).toLocaleDateString(
                              'en-BD',
                              {
                                day: 'numeric',
                              }
                            )
                          : ''}
                      </span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-muted-foreground flex flex-wrap items-center gap-4 text-sm">
                    {event.start_at && (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {new Date(event.start_at).toLocaleDateString('en-BD', {
                          weekday: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                    {event.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" />
                        {event.location}
                      </span>
                    )}
                    <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-medium">
                      {event.event_type}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}

          <div className="text-center">
            <Link
              href="/events"
              className="text-primary inline-flex items-center gap-1 text-sm font-semibold hover:underline"
            >
              View all events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
