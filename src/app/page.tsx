import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { QuranVerseClient } from '@/components/home/quran-verse-client';
import { MotionSection } from '@/components/home/motion-section';
import { MotionDiv } from '@/components/home/motion-div';
import { Skeleton } from '@/components/ui/skeleton';
import { getPublishedActivities } from '@/actions/activities';
import { getUpcomingEvents } from '@/actions/events';
import { getDailyQuranVerse } from '@/actions/quran';
import { getPublicReviews } from '@/actions/reviews';
import { getUser } from '@/lib/auth';
import { EventCard } from '@/components/event-card';
import { ReviewCard } from '@/components/reviews/review-card';
import { ReviewFormModal } from '@/components/reviews/review-form-modal';
import {
  BookOpen,
  Users,
  Mic,
  Heart,
  GraduationCap,
  Globe,
  Star,
  ArrowRight,
  type LucideIcon,
} from 'lucide-react';
import {
  fadeInUp,
  staggerContainer,
  staggerItem,
  cardHover,
} from '@/lib/motion';

// ─── Skip to content (accessibility) ───────────────────────────────────────────
function SkipLink() {
  return (
    <a
      href="#main-content"
      className="focus:bg-primary focus:text-foreground-on-primary sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:font-medium"
    >
      Skip to main content
    </a>
  );
}

// ─── Hero Section ──────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <MotionSection
      className="bg-background relative isolate overflow-hidden"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      {/* Geometric background motif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg stroke='%23b8860b' stroke-width='1'%3E%3Cpath d='M40 0 L80 20 L80 60 L40 80 L0 60 L0 20 Z'/%3E%3Cpath d='M40 15 L65 27.5 L65 52.5 L40 65 L15 52.5 L15 27.5 Z'/%3E%3Cpath d='M40 30 L55 37.5 L55 52.5 L40 60 L25 52.5 L25 37.5 Z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '80px 80px',
        }}
      />
      {/* Radial gradient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[600px]"
        style={{
          background:
            'radial-gradient(ellipse 80% 50% at 50% -20%, color-mix(in oklch, var(--color-primary) 12%, transparent), transparent)',
        }}
      />

      <div className="relative mx-auto max-w-6xl px-4 pt-20 pb-24 sm:px-6 sm:pt-24 sm:pb-32 lg:px-8 lg:pt-28 lg:pb-36">
        <div className="text-center">
          {/* Arabic tagline badge */}
          <div className="border-border-strong bg-surface mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 shadow-sm">
            <span
              className="font-arabic text-accent text-base"
              style={{ direction: 'rtl' }}
            >
              اللَّهُمَّ زِدْنِي عِلْمًا
            </span>
            <span className="text-foreground-muted">·</span>
            <span className="text-foreground-muted text-xs font-medium">
              O Allah, increase me in knowledge
            </span>
          </div>

          {/* Main heading */}
          <h1 className="font-display text-foreground mx-auto max-w-4xl text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">
            A Community That Seeks{' '}
            <span className="text-accent italic">Knowledge</span> & Lives{' '}
            <span className="text-primary italic">Faith</span>
          </h1>

          {/* Sub-heading */}
          <p className="text-foreground-muted mx-auto mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
            Islamic Knowledge Seekers of SUST — a platform where students at
            Shahjalal University of Science & Technology grow together through
            learning, reflection, and service.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <a
              href="#about"
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
            >
              Explore IKSS
            </a>
            <Link
              href="/join"
              className="border-border-strong bg-surface text-foreground hover:bg-surface-muted rounded-xl border px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
            >
              Join Our Community →
            </Link>
          </div>

          {/* Stats row */}
          <MotionDiv
            className="border-border bg-surface mx-auto mt-16 grid max-w-lg grid-cols-3 gap-6 rounded-2xl border p-6 shadow-sm sm:max-w-xl sm:gap-8"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {[
              { value: '20+', label: 'Years of Dawah' },
              { value: '1000+', label: 'Alumni Members' },
              { value: '50+', label: 'Annual Programs' },
            ].map((stat) => (
              <MotionDiv
                key={stat.label}
                className="text-center"
                initial="hidden"
                animate="visible"
                variants={staggerItem}
              >
                <p className="font-display text-primary text-2xl font-bold sm:text-3xl">
                  {stat.value}
                </p>
                <p className="text-foreground-muted mt-1 text-xs sm:text-sm">
                  {stat.label}
                </p>
              </MotionDiv>
            ))}
          </MotionDiv>
        </div>
      </div>

      {/* Bottom border separator */}
      <div className="bg-border absolute right-0 bottom-0 left-0 h-px" />
    </MotionSection>
  );
}

// ─── About / What is IKSS ──────────────────────────────────────────────────
function AboutSection() {
  const pillars = [
    'Knowledge-Driven',
    'Dawah-Oriented',
    'Non-Political',
    'Inclusive',
    'Community First',
  ];

  return (
    <MotionSection
      id="about"
      className="bg-surface-muted py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-16">
          {/* Left: text */}
          <div>
            <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
              Who We Are
            </p>
            <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
              What is IKSS?
            </h2>
            <div className="text-foreground-muted mt-6 space-y-4 text-base leading-relaxed">
              <p>
                The{' '}
                <strong className="text-foreground">
                  Islamic Knowledge Seekers of SUST
                </strong>{' '}
                (IKSS) is a student-run, dawah-oriented organization at
                Shahjalal University of Science & Technology (SUST), Sylhet,
                Bangladesh.
              </p>
              <p>
                We believe that true education does not stop at textbooks. IKSS
                provides a space where students can deepen their Islamic
                knowledge, strengthen their faith, and grow into purposeful
                individuals — spiritually, academically, and socially.
              </p>
              <p>
                We are <em>strictly non-political</em> — rooted in authentic
                Islamic scholarship, focused on character-building and service.
              </p>
            </div>

            {/* Pillars / Chips */}
            <div className="mt-8 flex flex-wrap gap-2">
              {pillars.map((p) => (
                <span
                  key={p}
                  className="border-border-strong bg-surface text-foreground-muted rounded-full border px-3 py-1 text-xs font-medium"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>

          {/* Right: hadith card */}
          <div className="relative">
            <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
              <div className="mb-6 flex items-center gap-3">
                <div className="bg-border h-px flex-1" />
                <span className="text-accent">✦</span>
                <div className="bg-border h-px flex-1" />
              </div>

              <blockquote>
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-foreground text-center text-2xl leading-loose"
                >
                  طَلَبُ الْعِلْمِ فَرِيضَةٌ عَلَى كُلِّ مُسْلِمٍ
                </p>
                <footer className="text-foreground-muted mt-4 text-center text-sm">
                  &ldquo;Seeking knowledge is an obligation upon every
                  Muslim.&rdquo;
                  <cite className="not-italic"> — Ibn Mājah</cite>
                </footer>
              </blockquote>

              <div className="mt-6 flex items-center gap-3">
                <div className="bg-border h-px flex-1" />
                <span className="text-accent">✦</span>
                <div className="bg-border h-px flex-1" />
              </div>

              <div className="mt-6 flex justify-center">
                <Image
                  src="/branding/logo.png"
                  alt="IKSS"
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full opacity-80"
                  loading="eager"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}

// ─── Vision & Goals ────────────────────────────────────────────────────────
function VisionGoalsSection() {
  const goals = [
    {
      icon: '📖',
      title: 'Cultivate Knowledge',
      desc: 'Providing structured programs for Islamic learning — from Quran to Fiqh — rooted in authentic scholarship.',
    },
    {
      icon: '🤝',
      title: 'Build Brotherhood & Sisterhood',
      desc: 'Creating a genuine community where Muslim students support, inspire, and grow alongside each other.',
    },
    {
      icon: '💡',
      title: 'Spread Dawah',
      desc: 'Sharing the message of Islam through wisdom, good character, and meaningful engagement on campus.',
    },
    {
      icon: '🌿',
      title: 'Develop Character',
      desc: 'Nurturing spiritual and moral development so graduates leave as upright, purposeful contributors to society.',
    },
  ];

  return (
    <MotionSection
      className="bg-background py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
            Our Direction
          </p>
          <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
            Vision & Goals
          </h2>
          <p className="text-foreground-muted mt-4 text-base leading-relaxed">
            Everything IKSS does flows from one core vision: a campus community
            deeply connected to its faith and actively contributing to the
            world.
          </p>
        </div>

        <MotionDiv
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          {goals.map((goal) => (
            <MotionDiv
              key={goal.title}
              whileHover={cardHover.hover}
              whileTap={cardHover.rest}
              className="border-border bg-surface rounded-2xl border p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="mb-4 text-3xl">{goal.icon}</div>
              <h3 className="font-display text-foreground mb-2 text-base font-semibold">
                {goal.title}
              </h3>
              <p className="text-foreground-muted text-sm leading-relaxed">
                {goal.desc}
              </p>
            </MotionDiv>
          ))}
        </MotionDiv>
      </div>
    </MotionSection>
  );
}

// ─── What We Do ────────────────────────────────────────────────────────────
function WhatWeDoSection() {
  const programs = [
    {
      icon: '🕌',
      category: 'Weekly',
      title: 'Dars & Halaqa',
      desc: 'Regular study circles where members gather to study Quran, Hadith, Fiqh, and Seerah with structured discussion and reflection.',
    },
    {
      icon: '📚',
      category: 'Monthly',
      title: 'Mega Halaqa',
      desc: 'A larger monthly gathering with invited scholars and extensive thematic discussions, drawing students from across campus.',
    },
    {
      icon: '📿',
      category: 'Ongoing',
      title: 'Quran Program',
      desc: 'Dedicated sessions for Quran recitation, Tajweed correction, and memorization support — open to all levels.',
    },
    {
      icon: '🌙',
      category: 'Seasonal',
      title: 'Ramadan Programs',
      desc: 'Intensive spiritual programs during Ramadan including Iftar Mahfil, Taraweeh arrangements, and daily halaqas.',
    },
    {
      icon: '🎓',
      category: 'Annual',
      title: 'Islamic Conference',
      desc: 'The signature IKSS Central Islamic Conference — a major annual event featuring prominent scholars and student delegates.',
    },
    {
      icon: '🤲',
      category: 'Social',
      title: 'Community Service',
      desc: 'Outreach programs, welfare initiatives, and support drives that embody the spirit of Islamic brotherhood in action.',
    },
  ];

  return (
    <MotionSection
      id="activities"
      className="bg-surface-muted py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
            Our Programs
          </p>
          <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
            What We Do
          </h2>
          <p className="text-foreground-muted mt-4 text-base leading-relaxed">
            From intimate weekly circles to major annual conferences, IKSS runs
            programs that cater to every stage of your Islamic journey.
          </p>
        </div>

        <MotionDiv
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          {programs.map((p) => (
            <MotionDiv
              key={p.title}
              whileHover={cardHover.hover}
              whileTap={cardHover.rest}
              className="border-border bg-surface flex gap-4 rounded-2xl border p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex-shrink-0">
                <div className="bg-primary-muted flex h-11 w-11 items-center justify-center rounded-xl text-xl">
                  {p.icon}
                </div>
              </div>
              <div>
                <p className="text-accent mb-1 text-xs font-semibold tracking-widest uppercase">
                  {p.category}
                </p>
                <h3 className="font-display text-foreground mb-1.5 text-sm font-semibold">
                  {p.title}
                </h3>
                <p className="text-foreground-muted text-xs leading-relaxed">
                  {p.desc}
                </p>
              </div>
            </MotionDiv>
          ))}
        </MotionDiv>
      </div>
    </MotionSection>
  );
}

// ─── Events Section ────────────────────────────────────────────────────────
async function EventsSection() {
  let events: Awaited<ReturnType<typeof getUpcomingEvents>> = [];
  let isLoading = true;

  try {
    events = await getUpcomingEvents(3);
  } catch {
    events = [];
  } finally {
    isLoading = false;
  }

  return (
    <MotionSection
      id="events"
      className="bg-background py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
              Mark Your Calendar
            </p>
            <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
              Upcoming Events
            </h2>
          </div>
          <Link
            href="/events"
            className="text-primary hover:text-primary-hover self-start text-sm font-medium underline underline-offset-4 sm:self-auto"
          >
            View all events →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rect" className="h-48" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="border-border bg-surface rounded-2xl border px-8 py-16 text-center">
            <p className="text-foreground-muted">
              No upcoming events at the moment. Check back soon!
            </p>
          </div>
        ) : (
          <MotionDiv
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {events.map((event) => (
              <MotionDiv
                key={event.id}
                initial="hidden"
                animate="visible"
                variants={staggerItem}
              >
                <EventCard event={event} />
              </MotionDiv>
            ))}
          </MotionDiv>
        )}
      </div>
    </MotionSection>
  );
}

// ─── Quran Verse Section ───────────────────────────────────────────────────
async function QuranVerseSection() {
  const verse = await getDailyQuranVerse();
  const isLoading = !verse;

  return (
    <MotionSection
      className="bg-surface-muted py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
            Daily Reflection
          </p>
          <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
            Verse of the Day
          </h2>
          <p className="text-foreground-muted mt-4 text-sm">
            Renewed each day — a moment to pause, read, and reflect.
          </p>
        </div>
        <div className="mt-10">
          {isLoading ? (
            <Skeleton variant="rect" className="mx-auto h-48 max-w-2xl" />
          ) : (
            <QuranVerseClient verse={verse} />
          )}
        </div>
      </div>
    </MotionSection>
  );
}

// ─── Member Experiences ────────────────────────────────────────────────────
async function TestimonialsSection() {
  const reviews = await getPublicReviews(6).catch(() => []);
  const user = await getUser();

  // Authenticated users go straight to reviews page; guests go through OAuth
  const shareHref = user ? '/reviews' : '/login?next=/reviews';

  return (
    <MotionSection
      className="bg-background py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
              From Our Members
            </p>
            <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
              Member Experiences
            </h2>
            <p className="text-foreground-muted mt-4 text-sm">
              Real stories from students whose time with IKSS shaped who they
              became.
            </p>
          </div>
          <Link
            href="/reviews"
            className="text-primary hover:text-primary-hover self-start text-sm font-medium underline underline-offset-4 sm:self-auto"
          >
            View all reviews →
          </Link>
        </div>

        {reviews.length === 0 ? (
          <div className="border-border bg-surface rounded-2xl border px-8 py-16 text-center">
            <p className="text-foreground-muted">
              No reviews yet. Be the first to share your experience!
            </p>
          </div>
        ) : (
          <MotionDiv
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            {reviews.map((review) => (
              <MotionDiv
                key={review.id}
                initial="hidden"
                animate="visible"
                variants={staggerItem}
              >
                <ReviewCard key={review.id} review={review} />
              </MotionDiv>
            ))}
          </MotionDiv>
        )}

        <div className="mt-10 text-center">
          {user ? (
            <ReviewFormModal triggerLabel="Share your experience" />
          ) : (
            <Link
              href={shareHref}
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
            >
              Share your experience <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </div>
    </MotionSection>
  );
}

// ─── Why Join IKSS ─────────────────────────────────────────────────────────
function WhyJoinSection() {
  const reasons = [
    {
      icon: '🧠',
      title: 'Structured Islamic Learning',
      desc: 'Follow a curriculum that grows with you — from beginner Seerah to advanced Fiqh discussions and beyond.',
    },
    {
      icon: '💬',
      title: 'Meaningful Conversations',
      desc: 'Engage in thoughtful dialogue about faith, purpose, and how to live Islamically in the modern world.',
    },
    {
      icon: '🫂',
      title: 'A Real Community',
      desc: 'Build lasting bonds with like-minded Muslim students who support you through your university journey and beyond.',
    },
    {
      icon: '🌍',
      title: 'Impact Beyond Campus',
      desc: 'Participate in outreach and service that connects your faith to real change in the community around you.',
    },
    {
      icon: '🎤',
      title: 'World-Class Events',
      desc: 'Attend the annual IKSS Islamic Conference and hear from prominent scholars, thinkers, and community leaders.',
    },
    {
      icon: '✨',
      title: 'Open to All',
      desc: 'IKSS welcomes every Muslim student — regardless of background, level of knowledge, or where you are in your journey.',
    },
  ];

  return (
    <MotionSection
      className="bg-surface-muted py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
            Your Decision
          </p>
          <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
            Why Join IKSS?
          </h2>
          <p className="text-foreground-muted mt-4 text-base leading-relaxed">
            University is a defining chapter. Make it count — with people,
            programs, and a purpose that outlasts the degree.
          </p>
        </div>

        <MotionDiv
          className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          {reasons.map((r, i) => (
            <MotionDiv
              key={r.title}
              whileHover={cardHover.hover}
              whileTap={cardHover.rest}
              className="border-border bg-surface relative rounded-2xl border p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-border absolute top-4 right-4 text-xs font-bold">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="mb-4 text-3xl">{r.icon}</div>
              <h3 className="font-display text-foreground mb-2 text-sm font-semibold">
                {r.title}
              </h3>
              <p className="text-foreground-muted text-xs leading-relaxed">
                {r.desc}
              </p>
            </MotionDiv>
          ))}
        </MotionDiv>
      </div>
    </MotionSection>
  );
}

// ─── Join CTA Section ──────────────────────────────────────────────────────
function JoinCTASection() {
  return (
    <MotionSection
      className="bg-background py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="bg-primary relative overflow-hidden rounded-3xl px-8 py-16 text-center sm:px-16">
          {/* Background motif inside CTA */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' stroke='%23ffffff' stroke-width='1'%3E%3Cpath d='M30 0 L60 15 L60 45 L30 60 L0 45 L0 15 Z'/%3E%3Cpath d='M30 10 L50 20 L50 40 L30 50 L10 40 L10 20 Z'/%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '60px 60px',
            }}
          />

          <div className="relative">
            {/* Arabic dua */}
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-foreground-on-primary/80 mb-4 text-xl"
            >
              اللَّهُمَّ زِدْنِي عِلْمًا
            </p>

            <h2 className="font-display text-foreground-on-primary text-3xl font-bold sm:text-4xl">
              Ready to Begin Your Journey?
            </h2>

            <p className="text-foreground-on-primary/80 mx-auto mt-4 max-w-xl text-base leading-relaxed">
              Whether you are a first-year student or a senior looking to give
              back, IKSS has a place for you. Join a community that will
              challenge, support, and inspire you.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/join"
                className="bg-surface text-primary hover:bg-surface-muted rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
              >
                Join IKSS Today
              </Link>
              <a
                href="#about"
                className="border-foreground-on-primary/30 text-foreground-on-primary hover:bg-foreground-on-primary/10 rounded-xl border px-6 py-3 text-sm font-semibold transition-all"
              >
                Learn More
              </a>
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}

const iconMap: Record<string, LucideIcon> = {
  BookOpen,
  Users,
  Mic,
  Heart,
  GraduationCap,
  Globe,
  Star,
};

// ─── Featured Activities Section ─────────────────────────────────────────────
async function FeaturedActivitiesSection() {
  const activities = await getPublishedActivities();
  const featured = activities.slice(0, 3);

  if (featured.length === 0) return null;

  return (
    <MotionSection
      className="bg-surface-muted py-20 sm:py-24 lg:py-28"
      initial="hidden"
      animate="visible"
      variants={fadeInUp}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-accent mb-3 text-xs font-semibold tracking-widest uppercase">
              Our Activities
            </p>
            <h2 className="font-display text-foreground text-3xl font-bold sm:text-4xl">
              Featured Activities
            </h2>
            <p className="text-foreground-muted mt-2 text-sm">
              Explore our ongoing programs and initiatives
            </p>
          </div>
          <Link
            href="/activities"
            className="text-primary hover:text-primary-hover inline-flex items-center gap-1 text-sm font-medium underline underline-offset-4 sm:self-auto"
          >
            View all activities
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <MotionDiv
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          {featured.map((activity) => {
            const IconComponent = activity.icon ? iconMap[activity.icon] : Star;

            return (
              <MotionDiv
                key={activity.id}
                whileHover={cardHover.hover}
                whileTap={cardHover.rest}
                className="group border-border bg-surface hover:border-primary/30 flex flex-col rounded-2xl border p-6 shadow-sm transition-all hover:shadow-lg"
              >
                <div className="bg-primary-muted text-primary group-hover:bg-primary group-hover:text-foreground-on-primary mb-4 flex h-12 w-12 items-center justify-center rounded-lg transition-colors">
                  {IconComponent ? (
                    <IconComponent className="h-6 w-6" />
                  ) : (
                    <Star className="h-6 w-6" />
                  )}
                </div>
                <h3 className="font-display text-foreground mb-2 text-lg font-semibold">
                  {activity.title}
                </h3>
                {activity.short_description && (
                  <p className="text-foreground-muted flex-1 text-sm leading-relaxed">
                    {activity.short_description}
                  </p>
                )}
                <span className="text-primary mt-4 inline-flex items-center gap-1 text-sm font-medium">
                  Learn more
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </MotionDiv>
            );
          })}
        </MotionDiv>
      </div>
    </MotionSection>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────
export default async function HomePage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <SkipLink />
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <VisionGoalsSection />
        <WhatWeDoSection />
        <FeaturedActivitiesSection />
        <EventsSection />
        <QuranVerseSection />
        <TestimonialsSection />
        <WhyJoinSection />
        <JoinCTASection />
      </main>
      <Footer />
    </div>
  );
}
