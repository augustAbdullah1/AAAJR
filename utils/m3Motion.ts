/**
 * Material 3 Expressive Motion Tokens & Variants
 * Based on Google Material 3 Expressive motion specifications.
 */

// Official Material 3 Cubic Bezier Easing Curves
export const M3_EASING = {
  // Emphasized (most expressive, used for hero elements, sheet transitions, major transforms)
  emphasized: [0.2, 0.0, 0.0, 1.0] as const,
  emphasizedDecelerate: [0.05, 0.7, 0.1, 1.0] as const,
  emphasizedAccelerate: [0.3, 0.0, 0.8, 0.15] as const,

  // Standard (used for simple fading, small icons, toggles)
  standard: [0.2, 0.0, 0.0, 1.0] as const,
  standardDecelerate: [0.0, 0.0, 0.2, 1.0] as const,
  standardAccelerate: [0.4, 0.0, 1.0, 1.0] as const,
};

// Material 3 Physical Spring Dynamics
export const M3_SPRINGS = {
  // Standard container transforms (cards opening, sheet expansion)
  expressiveSpatial: {
    type: 'spring' as const,
    damping: 28,
    stiffness: 320,
    mass: 0.9,
  },
  // Full-screen and bottom-sheet entrance
  expressiveModal: {
    type: 'spring' as const,
    damping: 30,
    stiffness: 350,
  },
  // Instant tactile touch feedback (buttons, switches, tiles)
  expressiveTouch: {
    type: 'spring' as const,
    damping: 22,
    stiffness: 420,
  },
  // Bouncy micro-interactions (tasbih beads, prayer checkmarks, confetti)
  expressiveBouncy: {
    type: 'spring' as const,
    damping: 18,
    stiffness: 280,
  },
  // Snappy tab and segmented button slider indicator
  expressiveSnappy: {
    type: 'spring' as const,
    damping: 26,
    stiffness: 380,
  },
};

// Standard Material 3 Framer Motion Variants
export const m3CardHoverTap = {
  whileHover: { 
    scale: 1.015,
    transition: M3_SPRINGS.expressiveTouch,
  },
  whileTap: { 
    scale: 0.97,
    transition: M3_SPRINGS.expressiveTouch,
  },
};

export const m3ContainerTransformVariants = {
  initial: {
    opacity: 0,
    scale: 0.94,
    y: 16,
  },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: M3_SPRINGS.expressiveSpatial,
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 12,
    transition: { duration: 0.15, ease: M3_EASING.emphasizedAccelerate },
  },
};

export const m3BottomSheetVariants = {
  initial: {
    y: '100%',
    opacity: 0,
  },
  animate: {
    y: 0,
    opacity: 1,
    transition: M3_SPRINGS.expressiveModal,
  },
  exit: {
    y: '100%',
    opacity: 0,
    transition: {
      type: 'spring',
      damping: 32,
      stiffness: 350,
    },
  },
};

export const m3FadeVariants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1, 
    transition: { duration: 0.22, ease: M3_EASING.emphasizedDecelerate } 
  },
  exit: { 
    opacity: 0, 
    transition: { duration: 0.15, ease: M3_EASING.emphasizedAccelerate } 
  },
};

export const m3StaggerChildren = (staggerMs: number = 0.04) => ({
  animate: {
    transition: {
      staggerChildren: staggerMs,
    },
  },
});
