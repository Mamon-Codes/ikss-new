'use client';

import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

interface MotionSectionProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
  variants?: Variants;
  initial?: boolean | string;
  animate?: boolean | string;
}

export function MotionSection({
  children,
  className,
  id,
  variants,
  initial = false,
  animate = 'visible',
}: MotionSectionProps) {
  return (
    <motion.section
      id={id}
      className={className}
      variants={variants}
      initial={initial}
      animate={animate}
    >
      {children}
    </motion.section>
  );
}
