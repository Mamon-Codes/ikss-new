'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

interface MotionDivProps {
  children: React.ReactNode;
  className?: string;
  variants?: Variants;
  initial?: boolean | string;
  animate?: boolean | string;
  // Passthrough animation props for framer-motion. Typed loosely because
  // framer-motion v13's MotionProps is not generic; the underlying
  // motion.div validates these at runtime.
  whileHover?: object;
  whileTap?: object;
}

export function MotionDiv({
  children,
  className,
  variants,
  initial = false,
  animate = 'visible',
  whileHover,
  whileTap,
}: MotionDivProps) {
  return (
    <motion.div
      className={className}
      variants={variants}
      initial={initial}
      animate={animate}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      whileHover={whileHover as any}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      whileTap={whileTap as any}
    >
      {children}
    </motion.div>
  );
}
