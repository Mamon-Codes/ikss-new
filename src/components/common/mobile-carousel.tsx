'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface MobileCarouselProps {
  children: React.ReactNode;
  className?: string;
  showArrows?: boolean;
}

export function MobileCarousel({
  children,
  className,
  showArrows = true,
}: MobileCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  }, []);

  const scrollLeft = useCallback(() => {
    if (!containerRef.current) return;
    containerRef.current.scrollBy({
      left: -300,
      behavior: 'smooth',
    });
  }, []);

  const scrollRight = useCallback(() => {
    if (!containerRef.current) return;
    containerRef.current.scrollBy({
      left: 300,
      behavior: 'smooth',
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('scroll', checkScroll);
    checkScroll();
    return () => el.removeEventListener('scroll', checkScroll);
  }, [checkScroll]);

  return (
    <div className={className}>
      <div
        ref={containerRef}
        className="flex flex-nowrap gap-6 overflow-x-auto pb-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {children}
      </div>
      {showArrows && (
        <div className="mt-2 flex items-center justify-between">
          <button
            onClick={scrollLeft}
            disabled={!canScrollLeft}
            className={`bg-surface text-primary border-border flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              canScrollLeft ? '' : 'opacity-0'
            }`}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={scrollRight}
            disabled={!canScrollRight}
            className={`bg-surface text-primary border-border flex h-10 w-10 items-center justify-center rounded-full border shadow-sm transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
              canScrollRight ? '' : 'opacity-0'
            }`}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
