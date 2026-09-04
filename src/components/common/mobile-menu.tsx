'use client';

import Link from 'next/link';
import { useState } from 'react';

interface NavLink {
  label: string;
  href: string;
}

interface MobileMenuProps {
  navLinks: NavLink[];
  isAuthenticated: boolean;
}

export function MobileMenu({ navLinks, isAuthenticated }: MobileMenuProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Hamburger button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="text-foreground-muted hover:bg-surface-muted flex items-center justify-center rounded-md p-2"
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

      {/* Mobile Menu Panel */}
      {mobileOpen && (
        <div className="bg-surface border-border fixed inset-x-0 top-[61px] z-50 border-b md:hidden">
          <div className="flex flex-col gap-1 px-4 py-4">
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
            <div className="border-border mt-3 border-t pt-3">
              {!isAuthenticated && (
                <Link
                  href="/join"
                  onClick={() => setMobileOpen(false)}
                  className="bg-primary text-foreground-on-primary hover:bg-primary-hover block rounded-md px-4 py-2.5 text-center text-sm font-medium transition-colors"
                >
                  Join IKSS
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
