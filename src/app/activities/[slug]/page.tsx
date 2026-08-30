import {
  getActivityBySlug,
  getPublishedActivities,
} from '@/actions/activities';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);

  if (!activity) {
    return { title: 'Activity Not Found — IKSS of SUST' };
  }

  return {
    title: `${activity.title} — IKSS of SUST`,
    description: activity.short_description ?? undefined,
  };
}

export async function generateStaticParams() {
  try {
    const activities = await getPublishedActivities();
    return activities.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

export default async function ActivityDetailPage({ params }: Props) {
  const { slug } = await params;
  const activity = await getActivityBySlug(slug);

  if (!activity || !activity.published) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/activities"
          className="text-foreground-muted hover:text-primary mb-8 inline-flex items-center gap-2 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Activities
        </Link>

        {/* Cover Image */}
        {activity.cover_image && (
          <div className="border-border mb-8 overflow-hidden rounded-xl border">
            <Image
              src={activity.cover_image}
              alt={activity.title}
              width={1200}
              height={400}
              className="h-64 w-full object-cover sm:h-80"
            />
          </div>
        )}

        {/* Title & Description */}
        <h1 className="font-display text-foreground text-3xl font-bold tracking-tight sm:text-4xl">
          {activity.title}
        </h1>

        {activity.short_description && (
          <p className="text-foreground-muted mt-4 text-lg leading-relaxed">
            {activity.short_description}
          </p>
        )}

        {/* Full description */}
        {activity.description && (
          <div className="border-border mt-8 border-t pt-8">
            <div className="prose prose-emerald max-w-none">
              {activity.description.split('\n').map((paragraph, i) => (
                <p
                  key={i}
                  className="text-foreground-muted mb-4 leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
