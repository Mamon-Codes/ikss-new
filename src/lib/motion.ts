import type { Variants } from 'framer-motion';

/**
 * IKSS Motion Variants
 *
 * Centralized animation definitions using the design token motion values
 * (--duration-fast, --duration-base, --duration-slow, --ease-standard).
 * All components should consume these shared variants rather than
 * defining one-off animations inline.
 */

export const motionConfig = {
  duration: {
    fast: 0.15,
    base: 0.25,
    slow: 0.4,
  },
  ease: [0.4, 0, 0.2, 1] as const,
} as const;

/**
 * Fade in + slide up. Ideal for section reveal on scroll/mount.
 */
export const fadeInUp: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionConfig.duration.base,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Fade in only. Ideal for subtle content appearance.
 */
export const fadeIn: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: motionConfig.duration.base,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Stagger container for animating children in sequence.
 */
export const staggerContainer: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

/**
 * Stagger child item paired with staggerContainer.
 */
export const staggerItem: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: motionConfig.duration.base,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Card hover lift + shadow. Used on activity/event/goal cards.
 */
export const cardHover: Variants = {
  rest: {
    y: 0,
    transition: {
      duration: motionConfig.duration.fast,
      ease: motionConfig.ease,
    },
  },
  hover: {
    y: -4,
    transition: {
      duration: motionConfig.duration.fast,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Modal / dialog overlay fade.
 */
export const overlay: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * Modal / dialog content scale + fade.
 */
export const modalContent: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 12 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: motionConfig.duration.base,
      ease: motionConfig.ease,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 12,
    transition: {
      duration: motionConfig.duration.fast,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Page layout transition (fade between routes).
 */
export const pageTransition: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: motionConfig.duration.base,
      ease: motionConfig.ease,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: motionConfig.duration.fast,
      ease: motionConfig.ease,
    },
  },
};

/**
 * Subtle pulse for empty/error state illustrations.
 */
export const pulse: Variants = {
  hidden: { opacity: 0.6 },
  visible: {
    opacity: 1,
    transition: {
      duration: 1.5,
      repeat: Infinity,
      repeatType: 'reverse',
      ease: motionConfig.ease,
    },
  },
};
