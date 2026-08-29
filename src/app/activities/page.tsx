import { getPublishedActivities } from '@/actions/activities';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import Link from 'next/link';
import {
  BookOpen,
  Users,
  Mic,
  Heart,
  GraduationCap,
  Globe,
  Star,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Users,
  Mic,
  Heart,
  GraduationCap,
  Globe,
  Star,
};

export const metadata = {
  title: 'Activities — IKSS of SUST',
  description: 'Explore the activities and programs of IKSS of SUST.',
};

export default async function ActivitiesPage() {
  const activities = await getPublishedActivities();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-12 text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Our Activities
          </h1>
          <p className="mt-4 text-lg text-foreground-muted">
            Discover the programs and initiatives we organize for the community.
          </p>
        </div>

        {/* Activities Grid */}
        {activities.length === 0 ? (
          <div className="rounded-xl border border-border bg-surface-muted px-8 py-16 text-center">
            <p className="text-foreground-muted">
              No activities available at the moment. Check back soon!
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => {
              const IconComponent = activity.icon
                ? iconMap[activity.icon]
                : Star;

              return (
                <Link
                  key={activity.id}
                  href={`/activities/${activity.slug}`}
                  className="group rounded-xl border border-border bg-surface p-6 transition-all hover:border-primary/30 hover:shadow-lg"
                  style={{
                    transitionDuration: 'var(--duration-normal)',
                    transitionTimingFunction: 'var(--ease-standard)',
                  }}
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary-muted text-primary transition-colors group-hover:bg-primary group-hover:text-foreground-on-primary">
                    {IconComponent ? (
                      <IconComponent className="h-6 w-6" />
                    ) : (
                      <Star className="h-6 w-6" />
                    )}
                  </div>
                  <h2 className="mb-2 font-display text-xl font-semibold text-foreground">
                    {activity.title}
                  </h2>
                  {activity.short_description && (
                    <p className="text-sm leading-relaxed text-foreground-muted">
                      {activity.short_description}
                    </p>
                  )}
                  <span className="mt-4 inline-flex items-center text-sm font-medium text-primary">
                    Learn more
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
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}