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
          <h1 className="font-display text-foreground text-4xl font-bold tracking-tight sm:text-5xl">
            Our Activities
          </h1>
          <p className="text-foreground-muted mt-4 text-lg">
            Discover the programs and initiatives we organize for the community.
          </p>
        </div>

        {/* Activities Grid */}
        {activities.length === 0 ? (
          <div className="border-border bg-surface-muted rounded-xl border px-8 py-16 text-center">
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
                  className="group border-border bg-surface hover:border-primary/30 rounded-xl border p-6 transition-all hover:shadow-lg"
                  style={{
                    transitionDuration: 'var(--duration-normal)',
                    transitionTimingFunction: 'var(--ease-standard)',
                  }}
                >
                  <div className="bg-primary-muted text-primary group-hover:bg-primary group-hover:text-foreground-on-primary mb-4 flex h-12 w-12 items-center justify-center rounded-lg transition-colors">
                    {IconComponent ? (
                      <IconComponent className="h-6 w-6" />
                    ) : (
                      <Star className="h-6 w-6" />
                    )}
                  </div>
                  <h2 className="font-display text-foreground mb-2 text-xl font-semibold">
                    {activity.title}
                  </h2>
                  {activity.short_description && (
                    <p className="text-foreground-muted text-sm leading-relaxed">
                      {activity.short_description}
                    </p>
                  )}
                  <span className="text-primary mt-4 inline-flex items-center text-sm font-medium">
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
