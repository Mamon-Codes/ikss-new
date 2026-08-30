import { Navbar } from '@/components/common/navbar';
import { Footer } from '@/components/common/footer';
import { Mail, Phone, MapPin } from 'lucide-react';

export const metadata = {
  title: 'Contact — IKSS of SUST',
  description:
    'Get in touch with Islamic Knowledge Seekers of SUST. Find our contact information and social media links.',
};

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-16 text-center">
          <h1 className="font-display text-foreground text-4xl font-bold tracking-tight sm:text-5xl">
            Contact <span className="text-primary">Us</span>
          </h1>
          <p className="text-foreground-muted mx-auto mt-4 max-w-2xl text-lg">
            Have questions or want to learn more about IKSS? We would love to
            hear from you. Reach out through any of the channels below.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="mb-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Email */}
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
            <div className="bg-primary-muted text-primary mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <Mail className="h-6 w-6" />
            </div>
            <h3 className="font-display text-foreground text-lg font-semibold">
              Email
            </h3>
            <p className="text-foreground-muted mt-2 text-sm">
              <span className="italic">[OFFICIAL IKSS EMAIL REQUIRED]</span>
            </p>
            <p className="text-foreground-muted mt-3 text-xs">
              Send us an email for inquiries about membership, events, or
              collaborations.
            </p>
          </div>

          {/* Phone */}
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
            <div className="bg-accent-muted text-accent mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <Phone className="h-6 w-6" />
            </div>
            <h3 className="font-display text-foreground text-lg font-semibold">
              Phone
            </h3>
            <p className="text-foreground-muted mt-2 text-sm">
              <span className="italic">
                [OFFICIAL IKSS PHONE NUMBER REQUIRED]
              </span>
            </p>
            <p className="text-foreground-muted mt-3 text-xs">
              Call or message us during working hours for urgent matters.
            </p>
          </div>

          {/* Address */}
          <div className="border-border bg-surface rounded-2xl border p-8 shadow-sm">
            <div className="bg-status-info-bg text-status-info mb-4 flex h-12 w-12 items-center justify-center rounded-xl">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="font-display text-foreground text-lg font-semibold">
              Address
            </h3>
            <p className="text-foreground-muted mt-2 text-sm">
              <span className="italic">[OFFICIAL IKSS ADDRESS REQUIRED]</span>
            </p>
            <p className="text-foreground-muted mt-3 text-xs">
              Visit us at SUST campus during office hours.
            </p>
          </div>
        </div>

        {/* Social Media */}
        <section className="mb-16">
          <h2 className="font-display text-foreground mb-8 text-center text-2xl font-semibold sm:text-3xl">
            Connect With Us
          </h2>
          <div className="mx-auto max-w-2xl">
            <div className="grid gap-4 sm:grid-cols-2">
              <a
                href="https://www.facebook.com/IKSSUST"
                target="_blank"
                rel="noopener noreferrer"
                className="border-border bg-surface hover:border-primary/30 flex items-center gap-4 rounded-xl border p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="bg-primary-muted text-primary flex h-12 w-12 items-center justify-center rounded-xl">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display text-foreground text-base font-semibold">
                    Facebook
                  </h3>
                  <p className="text-foreground-muted text-sm">@IKSSUST</p>
                </div>
              </a>
              <a
                href="https://www.youtube.com/@IslamicKnowledgeSeekersofSUST"
                target="_blank"
                rel="noopener noreferrer"
                className="border-border bg-surface hover:border-primary/30 flex items-center gap-4 rounded-xl border p-6 shadow-sm transition-all hover:shadow-md"
              >
                <div className="bg-accent-muted text-accent flex h-12 w-12 items-center justify-center rounded-xl">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-display text-foreground text-base font-semibold">
                    YouTube
                  </h3>
                  <p className="text-foreground-muted text-sm">
                    @IslamicKnowledgeSeekersofSUST
                  </p>
                </div>
              </a>
            </div>
          </div>
        </section>

        {/* Additional Info */}
        <section>
          <div className="border-border bg-surface rounded-2xl border p-8 text-center shadow-sm sm:p-12">
            <h2 className="font-display text-foreground text-xl font-semibold sm:text-2xl">
              Want to Join IKSS?
            </h2>
            <p className="text-foreground-muted mx-auto mt-3 max-w-lg text-base">
              If you are a SUST student interested in becoming a member, start
              by signing in with your Google account and completing the
              membership application.
            </p>
            <a
              href="/login"
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover mt-6 inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
            >
              Get Started
              <svg
                className="h-4 w-4"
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
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
