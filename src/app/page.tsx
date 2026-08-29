import Link from "next/link";
import { Navbar } from "@/components/common/navbar";
import { Footer } from "@/components/common/footer";
import { QuranVerseClient } from "@/components/home/quran-verse-client";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* ─── Hero Section ─── */}
        <section className="relative overflow-hidden bg-primary-muted">
          {/* Decorative geometric pattern */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%231f5f47' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          <div className="container-narrow section-padding relative text-center">
            <div className="mx-auto max-w-3xl space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-foreground-muted shadow-sm">
                <span className="inline-block h-2 w-2 rounded-full bg-primary" />
                Shahjalal University of Science & Technology
              </div>

              {/* Title */}
              <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
                Islamic Knowledge{" "}
                <span className="text-primary">Seekers</span>{" "}
                <span className="block sm:inline">of SUST</span>
              </h1>

              {/* Subtitle */}
              <p className="mx-auto max-w-xl text-lg leading-relaxed text-foreground-muted">
                Seeking Knowledge, Living Faith — a dawah-oriented, social, and
                non-political student community at SUST.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-foreground-on-primary shadow-sm transition-colors hover:bg-primary-hover"
                >
                  Join IKSS
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </Link>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 rounded-lg border border-border-strong px-6 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-muted"
                >
                  Learn More
                </a>
              </div>
            </div>
          </div>

          {/* Bottom wave */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg
              viewBox="0 0 1440 56"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full text-background"
              preserveAspectRatio="none"
            >
              <path
                d="M0 56h1440V28C1320 4 1200 0 1080 12 960 24 840 48 720 48 600 48 480 24 360 12 240 0 120 4 0 28v28z"
                fill="currentColor"
              />
            </svg>
          </div>
        </section>

        {/* ─── Daily Quran Verse ─── */}
        <section className="section-padding bg-background">
          <div className="container-narrow">
            <div className="mb-8 text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Verse of the Day
              </p>
            </div>
            <QuranVerseClient />
          </div>
        </section>

        {/* ─── About Section ─── */}
        <section id="about" className="section-padding bg-surface">
          <div className="container-narrow">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                About Us
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
                Who We Are
              </h2>
              <p className="mt-6 text-base leading-relaxed text-foreground-muted">
                IKSS is a dawah-oriented, social, and non-political platform,
                registered as a club of SUST. It provides a supportive community
                where students can seek knowledge, develop themselves, benefit
                from one another, and move forward through mutual cooperation.
              </p>
              <p className="mt-4 text-base leading-relaxed text-foreground-muted">
                IKSS is not just a collection of programs — it is a community, a
                journey of learning together, and a path of progressing in
                matters of faith through knowledge, practice, and mutual
                cooperation.
              </p>
            </div>

            {/* Mission & Vision cards */}
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-surface-elevated p-8 shadow-sm">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted text-primary">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Our Mission
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  To seek knowledge, embody it in life, and move forward through
                  mutual cooperation — by helping students learn, reflect,
                  apply, support one another, and grow together.
                </p>
              </div>

              <div className="rounded-xl border border-border bg-surface-elevated p-8 shadow-sm">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted text-accent">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </div>
                <h3 className="font-display text-xl font-semibold text-foreground">
                  Our Vision
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  A university community that grows together through knowledge,
                  practice, intellectual development, self-improvement, mutual
                  cooperation, and a supportive community — guided by the spirit
                  of &ldquo;Seeking Knowledge, Living Faith.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Goals Section ─── */}
        <section className="section-padding bg-background">
          <div className="container-narrow">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                What We Strive For
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
                Our Goals
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/></svg>
                  ),
                  title: "Seeking Knowledge",
                  desc: "Encourage acquisition of beneficial knowledge.",
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  ),
                  title: "Living Faith",
                  desc: "Encourage embodying knowledge in daily life.",
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z"/><path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z"/><path d="M12 2v2"/><path d="M12 22v-2"/><path d="m17 20.66-1-1.73"/><path d="M11 10.27 7 3.34"/><path d="m20.66 17-1.73-1"/><path d="m3.34 7 1.73 1"/><path d="M14 12h8"/><path d="M2 12h2"/><path d="m20.66 7-1.73 1"/><path d="m3.34 17 1.73-1"/><path d="m17 3.34-1 1.73"/><path d="m11 13.73-4 6.93"/></svg>
                  ),
                  title: "Self Development",
                  desc: "Support intellectual, spiritual, and personal growth.",
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                  ),
                  title: "Mutual Cooperation",
                  desc: "Foster peer support in learning and growth.",
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
                  ),
                  title: "Community Building",
                  desc: "Build a space to learn, reflect, and grow together.",
                },
                {
                  icon: (
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                  ),
                  title: "Intellectual Development",
                  desc: "Enable learning, thinking, and discussion.",
                },
              ].map((goal) => (
                <div
                  key={goal.title}
                  className="group rounded-xl border border-border bg-surface p-6 transition-all hover:border-primary/30 hover:shadow-md"
                  style={{
                    transitionDuration: "var(--duration-base)",
                    transitionTimingFunction: "var(--ease-standard)",
                  }}
                >
                  <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary-muted text-primary transition-colors group-hover:bg-primary group-hover:text-foreground-on-primary">
                    {goal.icon}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-foreground">
                    {goal.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-foreground-muted">
                    {goal.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ─── Activities Section ─── */}
        <section id="activities" className="section-padding bg-surface">
          <div className="container-narrow">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                What We Do
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
                Our Activities
              </h2>
              <p className="mt-4 text-base text-foreground-muted">
                From structured courses to open study circles, IKSS offers
                programs that nurture knowledge and faith.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {/* Knowledge Programs */}
              <div className="rounded-xl border border-border bg-background p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 10 3 12 0v-5"/></svg>
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Knowledge-Seeking Programs
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-foreground-muted">
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                    Farz-e-Ain Ilm Course
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                    Tajweed Education Course
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-primary" />
                    Masail Course
                  </li>
                </ul>
              </div>

              {/* Weekly Study Circles */}
              <div className="rounded-xl border border-border bg-background p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-accent-muted text-accent">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Weekly Study Circles
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  Regular sessions for learning, thinking, discussion, and
                  exchange of ideas on various intellectual topics.
                </p>
              </div>

              {/* Monthly Halaqah */}
              <div className="rounded-xl border border-border bg-background p-6">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>
                </div>
                <h3 className="font-display text-lg font-semibold text-foreground">
                  Monthly Halaqah
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                  A monthly gathering for spiritual nourishment, Q&A, and
                  guidance from knowledgeable speakers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Events Section ─── */}
        <section id="events" className="section-padding bg-background">
          <div className="container-narrow">
            <div className="mx-auto mb-12 max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Highlights
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
                Major Events
              </h2>
            </div>

            <div className="mx-auto max-w-2xl">
              <div className="overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
                {/* Event accent bar */}
                <div className="h-1.5 bg-gradient-to-r from-primary to-accent" />
                <div className="p-8">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-muted px-3 py-1 text-xs font-medium text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                    2025
                  </div>
                  <h3 className="font-display text-2xl font-bold text-foreground">
                    IKSS Central Islamic Conference
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
                    Organized in 2025, the conference received a strong response
                    across the SUST campus, featuring renowned speakers and
                    thought-provoking discussions.
                  </p>

                  <div className="mt-6">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                      Notable Guests
                    </p>
                    <div className="flex flex-col gap-2">
                      {[
                        "Sheikh Abul Bashar Saiful Islam",
                        "Professor Mukhtar Ahmad",
                        "Historian Imran Raihan",
                      ].map((guest) => (
                        <div
                          key={guest}
                          className="flex items-center gap-3 rounded-lg bg-surface-muted px-4 py-2.5 text-sm text-foreground"
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-muted text-xs font-semibold text-primary">
                            {guest
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          {guest}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─── Community Journey Section ─── */}
        <section className="section-padding bg-surface">
          <div className="container-narrow">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                Our Journey
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-foreground sm:text-4xl">
                More Than a Club
              </h2>
              <p className="mt-4 text-base leading-relaxed text-foreground-muted">
                IKSS is more than a program-organizing platform. It represents a
                community, a shared journey, and growth through knowledge,
                practice, and mutual cooperation.
              </p>

              {/* Journey steps */}
              <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-sm">
                {["Learn", "Reflect", "Practice", "Support", "Grow"].map(
                  (step, i) => (
                    <div key={step} className="flex items-center gap-3">
                      <span className="inline-flex h-9 items-center rounded-full border border-border bg-surface-elevated px-4 font-medium text-foreground shadow-sm">
                        {step}
                      </span>
                      {i < 4 && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-accent"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      )}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ─── CTA Section ─── */}
        <section className="section-padding bg-primary">
          <div className="container-narrow text-center">
            <h2 className="font-display text-3xl font-bold text-foreground-on-primary sm:text-4xl">
              Ready to Seek Knowledge?
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-base text-foreground-on-primary/80">
              Join IKSS and be part of a community that learns, reflects,
              practices, supports, and grows together.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-cream-50"
              >
                Join IKSS Today
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>
              <a
                href="https://www.facebook.com/IKSSUST"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-foreground-on-primary transition-colors hover:bg-white/10"
              >
                Follow on Facebook
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}