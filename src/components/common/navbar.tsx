'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'About', href: '/about' },
    { label: 'Activities', href: '/activities' },
    { label: 'Events', href: '/events' },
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
            <Link
              href="/login"
              className="border-border-strong text-foreground hover:bg-surface-muted rounded-md border px-4 py-2 text-sm font-medium transition-colors"
              style={{
                transitionDuration: 'var(--duration-fast)',
                transitionTimingFunction: 'var(--ease-standard)',
              }}
            >
              Log in
            </Link>
            <Link
              href="/login"
              className="bg-primary text-foreground-on-primary hover:bg-primary-hover rounded-md px-4 py-2 text-sm font-medium transition-colors"
              style={{
                transitionDuration: 'var(--duration-fast)',
                transitionTimingFunction: 'var(--ease-standard)',
              }}
            >
              Join IKSS
            </Link>
          </div>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="text-foreground-muted hover:bg-surface-muted flex items-center justify-center rounded-md p-2 md:hidden"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="4" y1="8" x2="20" y2="8" />
              <line x1="4" y1="16" x2="20" y2="16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-border bg-surface border-t px-4 pt-2 pb-4 md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-foreground-muted hover:bg-primary-muted hover:text-primary rounded-md px-3 py-2.5 text-sm font-medium transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="border-border mt-3 flex flex-col gap-2 border-t pt-3">
              <Link
                href="/login"
                className="border-border-strong text-foreground hover:bg-surface-muted rounded-md border px-4 py-2.5 text-center text-sm font-medium transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/login"
                className="bg-primary text-foreground-on-primary hover:bg-primary-hover rounded-md px-4 py-2.5 text-center text-sm font-medium transition-colors"
              >
                Join IKSS
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
