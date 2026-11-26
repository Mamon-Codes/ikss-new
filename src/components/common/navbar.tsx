import Link from 'next/link';
import Image from 'next/image';
import { getUser } from '@/lib/auth';
import { UserNav } from './user-nav';
import { MobileMenu } from './mobile-menu';

export async function Navbar() {
  const user = await getUser();

  const navLinks = [
    { label: 'About', href: '/about' },
    { label: 'Activities', href: '/activities' },
    { label: 'Events', href: '/events' },
    { label: 'Reviews', href: '/reviews' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <header className="border-border bg-surface/90 sticky top-0 z-50 border-b backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/branding/logo.png"
            alt="IKSS Logo"
            width={40}
            height={40}
            className="h-10 w-10 rounded-full"
            loading="eager"
            priority
          />
          <div className="flex flex-col">
            <span className="font-display text-foreground text-lg leading-tight font-semibold">
              IKSS
            </span>
            <span className="text-foreground-muted text-xs">of SUST</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-foreground-muted hover:bg-primary-muted hover:text-primary rounded-md px-3 py-2 text-sm font-medium transition-colors"
              style={{
                transitionDuration: 'var(--duration-fast)',
                transitionTimingFunction: 'var(--ease-standard)',
              }}
            >
              {link.label}
            </a>
          ))}
          <div className="ml-3 flex items-center gap-2">
            {user ? (
              <UserNav user={user} />
            ) : (
              <Link
                href="/join"
                className="bg-primary text-foreground-on-primary hover:bg-primary-hover rounded-md px-4 py-2 text-sm font-medium transition-colors"
                style={{
                  transitionDuration: 'var(--duration-fast)',
                  transitionTimingFunction: 'var(--ease-standard)',
                }}
              >
                Join IKSS
              </Link>
            )}
          </div>
        </div>

        {/* Mobile: nav links + auth */}
        <div className="flex items-center gap-2 md:hidden">
          {user && <UserNav user={user} />}
          <MobileMenu navLinks={navLinks} isAuthenticated={!!user} />
        </div>
      </nav>
    </header>
  );
}
