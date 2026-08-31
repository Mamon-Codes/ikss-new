import Link from 'next/link';
import { getApprovedReviews } from '@/actions/reviews';
import { ReviewCard } from '@/components/reviews/review-card';
import { ReviewFormModal } from '@/components/reviews/review-form-modal';
import { getUser } from '@/lib/auth';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

export const metadata = {
  title: 'Member Reviews — IKSS',
  description:
    'Read what members say about their experience with Islamic Knowledge Seekers of SUST.',
};

export default async function ReviewsPage() {
  const reviews = await getApprovedReviews().catch(() => []);
  const user = await getUser();

  return (
    <>
      <Navbar />
      <main className="bg-background min-h-screen">
        {/* Header */}
        <section className="bg-surface-muted py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <div className="border-border-strong bg-surface mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border shadow-sm">
              <MessageSquare className="text-primary h-6 w-6" />
            </div>
            <h1 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
              Member Experiences
            </h1>
            <p className="text-foreground-muted mx-auto mt-4 max-w-2xl text-base leading-relaxed">
              Hear from students whose lives have been shaped by their journey
              with IKSS — real stories of growth, community, and purpose.
            </p>
          </div>
        </section>

        {/* Reviews grid */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            {reviews.length === 0 ? (
              <div className="border-border bg-surface rounded-2xl border px-8 py-16 text-center">
                <MessageSquare className="text-border mx-auto mb-4 h-12 w-12" />
                <h2 className="text-foreground text-lg font-semibold">
                  No reviews yet
                </h2>
                <p className="text-foreground-muted mt-2 text-sm">
                  Be the first to share your experience with IKSS.
                </p>
                <div className="mt-6">
                  {user ? (
                    <ReviewFormModal triggerLabel="Write a Review" />
                  ) : (
                    <Link
                      href="/login?next=/reviews"
                      className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-block rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
                    >
                      Sign in to Review
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {reviews.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Submit review section */}
        <section className="bg-surface-muted py-12 sm:py-16">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6 lg:px-8">
            {user ? (
              <>
                <h2 className="text-foreground text-xl font-semibold">
                  Have something to share?
                </h2>
                <p className="text-foreground-muted mt-2 text-sm">
                  Your story could inspire the next student to join IKSS.
                </p>
                <div className="mt-6 flex justify-center">
                  <ReviewFormModal />
                </div>
              </>
            ) : (
              <Card className="border-border bg-surface">
                <CardContent className="py-10 text-center">
                  <h2 className="text-foreground text-xl font-semibold">
                    Share Your Experience
                  </h2>
                  <p className="text-foreground-muted mt-2 text-sm">
                    Sign in with Google to submit a review about your journey
                    with IKSS.
                  </p>
                  <Link
                    href="/login?next=/reviews"
                    className="bg-primary text-foreground-on-primary hover:bg-primary-hover mt-6 inline-block rounded-lg px-6 py-2.5 text-sm font-semibold transition-colors"
                  >
                    Sign in to Review
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}


