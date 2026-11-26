'use client';

import Link from 'next/link';
import Image from 'next/image';

export function LogoLink() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Link
      href="/"
      className="flex cursor-pointer items-center gap-3"
      onClick={scrollToTop}
    >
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
  );
}
