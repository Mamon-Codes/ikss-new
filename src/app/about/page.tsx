import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import {
  BookOpen,
  Heart,
  Users,
  Lightbulb,
  Target,
  Sparkles,
} from 'lucide-react';

export const metadata = {
  title: 'About — IKSS of SUST',
  description:
    'Learn about Islamic Knowledge Seekers of SUST — our mission, vision, goals, and the community we are building.',
};

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-16 text-center">
          <h1 className="font-display text-foreground text-4xl font-bold tracking-tight sm:text-5xl">
            About <span className="text-primary">IKSS</span>
          </h1>
          <p className="text-foreground-muted mx-auto mt-4 max-w-2xl text-lg">
            Islamic Knowledge Seekers of SUST — a dawah-oriented, social, and
            non-political platform, registered as a club of Shahjalal University
            of Science and Technology.
          </p>
        </div>

        {/* Who We Are */}
        <section className="mb-16">
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm sm:p-12">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="font-display text-foreground text-2xl font-semibold sm:text-3xl">
                Who We Are
              </h2>
              <p className="text-foreground-muted mt-4 text-base leading-relaxed">
                IKSS is not just a collection of programs — it is a community, a
                journey of learning together, and a path of progressing in
                matters of faith through knowledge, practice, and mutual
                cooperation.
              </p>
              <p className="text-foreground-muted mt-4 text-base leading-relaxed">
                We provide a supportive community where students can seek
                knowledge, develop themselves, benefit from one another, and
                move forward through mutual cooperation.
              </p>
            </div>
          </div>
        </section>

        {/* Mission & Vision */}
        <div className="mb-16 grid gap-8 md:grid-cols-2">
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
            <div className="bg-primary-muted text-primary mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="font-display text-foreground text-xl font-semibold">
              Our Mission
            </h3>
            <p className="text-foreground-muted mt-3 text-base leading-relaxed">
              To seek knowledge, embody it in life, and move forward through
              mutual cooperation — by helping students learn, reflect, apply,
              support one another, and grow together.
            </p>
          </div>
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
            <div className="bg-accent-muted text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-display text-foreground text-xl font-semibold">
              Our Vision
            </h3>
            <p className="text-foreground-muted mt-3 text-base leading-relaxed">
              A university community that grows together through knowledge,
              practice, intellectual development, self-improvement, mutual
              cooperation, and a supportive community — guided by the spirit of
              &ldquo;Seeking Knowledge, Living Faith.&rdquo;
            </p>
          </div>
        </div>

        {/* Goals */}
        <section className="mb-16">
          <h2 className="font-display text-foreground mb-8 text-center text-2xl font-semibold sm:text-3xl">
            Our Goals
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: 'Seeking Knowledge',
                description:
                  'Encourage acquisition of beneficial knowledge from authentic sources.',
              },
              {
                icon: Heart,
                title: 'Living Faith',
                description:
                  'Encourage embodying that knowledge in daily life through practice and sincerity.',
              },
              {
                icon: Lightbulb,
                title: 'Self Development',
                description:
                  'Support intellectual, spiritual, and personal growth of every member.',
              },
              {
                icon: Users,
                title: 'Mutual Cooperation',
                description:
                  'Foster peer support in learning, growth, and serving the community.',
              },
              {
                icon: Target,
                title: 'Community Building',
                description:
                  'Build a space to learn, reflect, and grow together as a unified brotherhood.',
              },
              {
                icon: Sparkles,
                title: 'Intellectual Development',
                description:
                  'Enable learning, critical thinking, and meaningful discussion on important topics.',
              },
            ].map((goal) => (
              <div
                key={goal.title}
                className="border-border bg-surface hover:border-primary/30 rounded-xl border p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="bg-primary-muted text-primary mb-4 flex h-10 w-10 items-center justify-center rounded-lg">
                  <goal.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-foreground text-lg font-semibold">
                  {goal.title}
                </h3>
                <p className="text-foreground-muted mt-2 text-sm leading-relaxed">
                  {goal.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Our Journey */}
        <section className="mb-16">
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm sm:p-12">
            <h2 className="font-display text-foreground mb-6 text-center text-2xl font-semibold sm:text-3xl">
              Our Journey
            </h2>
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center sm:gap-6">
                {['Learn', 'Reflect', 'Practice', 'Support', 'Grow'].map(
                  (step, index) => (
                    <div key={step} className="flex items-center gap-2">
                      <div className="bg-primary text-foreground-on-primary flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold">
                        {index + 1}
                      </div>
                      <span className="text-foreground text-sm font-medium">
                        {step}
                      </span>
                      {index < 4 && (
                        <span className="text-foreground-muted hidden sm:inline">
                          →
                        </span>
                      )}
                    </div>
                  )
                )}
              </div>
              <p className="text-foreground-muted mt-6 text-center text-base leading-relaxed">
                IKSS is more than a program-organizing platform. It represents a
                community, a shared journey, and growth through knowledge,
                practice, and mutual cooperation.
              </p>
            </div>
          </div>
        </section>

        {/* Community Statement */}
        <section>
          <div className="border-border bg-primary-muted/30 rounded-2xl border p-8 text-center shadow-sm sm:p-12">
            <p
              className="font-arabic text-primary mx-auto max-w-2xl text-2xl leading-relaxed"
              style={{ direction: 'rtl' }}
            >
              اللَّهُمَّ زِدْنِي عِلْمًا
            </p>
            <p className="text-foreground-muted mt-3 text-base">
              &ldquo;O Allah, increase me in knowledge.&rdquo;
            </p>
            <p className="text-foreground-muted mx-auto mt-6 max-w-xl text-sm">
              This dua reflects the essence of everything we do at IKSS —
              seeking knowledge that brings us closer to Allah and benefits
              humanity.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
