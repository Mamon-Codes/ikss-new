'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface SkeletonProps {
  variant?: 'text' | 'circle' | 'rect' | 'pulse';
  className?: string;
}

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, variant = 'text' }, ref) => {
    const baseStyles =
      'animate-pulse rounded-md bg-surface-muted border border-border';

    const variantStyles: Record<string, string> = {
      text: 'h-4 w-full',
      circle: 'h-10 w-10 rounded-full',
      rect: 'h-8 w-full',
      pulse: 'h-4 w-3/4',
    };

    return (
      <motion.div
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], className)}
        initial="hidden"
        animate="visible"
        variants={{
          hidden: { opacity: 0.5 },
          visible: { opacity: 1 },
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          repeatType: 'reverse',
        }}
      />
    );
  }
);

Skeleton.displayName = 'Skeleton';

export { Skeleton };
