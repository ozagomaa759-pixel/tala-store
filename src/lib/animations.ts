
import type {
  Transition,
  Variants,
  TargetAndTransition,
} from "framer-motion";

/* ============================================================
   TALA MOTION SYSTEM
   Luxury Editorial × Modern Gen Z

   Central animation language for the entire TALA experience.

   Principles:
   - Smooth, intentional movement
   - Fast interaction feedback
   - Elegant editorial entrances
   - Lightweight transitions
   - Consistent timing and easing
   - Respect for reduced-motion preferences
   ============================================================ */

/* ============================================================
   01. BRAND MOTION IDENTITY
   ============================================================ */

export const TALA_MOTION = {
  brand: "TALA",

  direction: "luxury-editorial",

  philosophy: [
    "Subtle movement over excessive effects",
    "Fast feedback for interactive elements",
    "Slow and elegant visual transitions",
    "Consistent motion across every page",
    "Accessibility before decoration",
  ],

  defaultDuration: 0.55,

  defaultStagger: 0.08,

  defaultViewportAmount: 0.16,
} as const;

/* ============================================================
   02. EASING CURVES
   ============================================================ */

export const TALA_EASE = {
  luxury: [0.22, 1, 0.36, 1],

  editorial: [0.16, 1, 0.3, 1],

  smooth: [0.4, 0, 0.2, 1],

  standard: [0.25, 0.1, 0.25, 1],

  entrance: [0.18, 0.89, 0.32, 1],

  exit: [0.7, 0, 0.84, 0],

  linear: [0, 0, 1, 1],
} as const;

/* ============================================================
   03. DURATION SCALE
   ============================================================ */

export const TALA_DURATION = {
  instant: 0.12,

  micro: 0.18,

  fast: 0.25,

  quick: 0.35,

  normal: 0.5,

  elegant: 0.65,

  slow: 0.85,

  cinematic: 1.1,

  hero: 1.35,

  extended: 1.6,
} as const;

/* ============================================================
   04. SHARED TRANSITIONS
   ============================================================ */

export const TALA_TRANSITIONS = {
  instant: {
    duration: TALA_DURATION.instant,
    ease: TALA_EASE.standard,
  },

  micro: {
    duration: TALA_DURATION.micro,
    ease: TALA_EASE.luxury,
  },

  fast: {
    duration: TALA_DURATION.fast,
    ease: TALA_EASE.luxury,
  },

  smooth: {
    duration: TALA_DURATION.normal,
    ease: TALA_EASE.luxury,
  },

  elegant: {
    duration: TALA_DURATION.elegant,
    ease: TALA_EASE.editorial,
  },

  cinematic: {
    duration: TALA_DURATION.cinematic,
    ease: TALA_EASE.luxury,
  },

  hero: {
    duration: TALA_DURATION.hero,
    ease: TALA_EASE.editorial,
  },

  image: {
    duration: TALA_DURATION.slow,
    ease: TALA_EASE.luxury,
  },

  exit: {
    duration: 0.3,
    ease: TALA_EASE.exit,
  },

  linear: {
    duration: 1,
    ease: TALA_EASE.linear,
  },
} satisfies Record<string, Transition>;

/* ============================================================
   05. VIEWPORT SETTINGS
   ============================================================ */

export const TALA_VIEWPORT = {
  once: true,

  amount: TALA_MOTION.defaultViewportAmount,

  margin: "0px 0px -55px 0px",
} as const;

export const TALA_VIEWPORT_EARLY = {
  once: true,

  amount: 0.08,

  margin: "0px 0px -25px 0px",
} as const;

export const TALA_VIEWPORT_STRICT = {
  once: true,

  amount: 0.3,

  margin: "0px 0px -80px 0px",
} as const;

/* ============================================================
   06. BASIC ENTRANCE VARIANTS
   ============================================================ */

const fade: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    transition: TALA_TRANSITIONS.exit,
  },
};

const fadeUp: Variants = {
  hidden: {
    opacity: 0,

    y: 28,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    y: -12,

    transition: TALA_TRANSITIONS.exit,
  },
};

const fadeUpSmall: Variants = {
  hidden: {
    opacity: 0,

    y: 14,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: TALA_TRANSITIONS.smooth,
  },

  exit: {
    opacity: 0,

    y: -6,

    transition: TALA_TRANSITIONS.exit,
  },
};

const fadeDown: Variants = {
  hidden: {
    opacity: 0,

    y: -22,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    y: -10,

    transition: TALA_TRANSITIONS.exit,
  },
};

const fadeLeft: Variants = {
  hidden: {
    opacity: 0,

    x: 28,
  },

  visible: {
    opacity: 1,

    x: 0,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    x: 12,

    transition: TALA_TRANSITIONS.exit,
  },
};

const fadeRight: Variants = {
  hidden: {
    opacity: 0,

    x: -28,
  },

  visible: {
    opacity: 1,

    x: 0,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    x: -12,

    transition: TALA_TRANSITIONS.exit,
  },
};

/* ============================================================
   07. SCALE VARIANTS
   ============================================================ */

const scaleIn: Variants = {
  hidden: {
    opacity: 0,

    scale: 0.94,
  },

  visible: {
    opacity: 1,

    scale: 1,

    transition: TALA_TRANSITIONS.elegant,
  },

  exit: {
    opacity: 0,

    scale: 0.97,

    transition: TALA_TRANSITIONS.exit,
  },
};

const scaleInSoft: Variants = {
  hidden: {
    opacity: 0,

    scale: 0.975,
  },

  visible: {
    opacity: 1,

    scale: 1,

    transition: TALA_TRANSITIONS.smooth,
  },

  exit: {
    opacity: 0,

    scale: 0.985,

    transition: TALA_TRANSITIONS.exit,
  },
};

const scaleUp: Variants = {
  hidden: {
    opacity: 0,

    scale: 1.045,
  },

  visible: {
    opacity: 1,

    scale: 1,

    transition: TALA_TRANSITIONS.cinematic,
  },

  exit: {
    opacity: 0,

    scale: 1.02,

    transition: TALA_TRANSITIONS.exit,
  },
};

/* ============================================================
   08. EDITORIAL TEXT VARIANTS
   ============================================================ */

const editorialText: Variants = {
  hidden: {
    opacity: 0,

    y: 22,

    filter: "blur(5px)",
  },

  visible: {
    opacity: 1,

    y: 0,

    filter: "blur(0px)",

    transition: {
      duration: 0.75,

      ease: TALA_EASE.editorial,
    },
  },

  exit: {
    opacity: 0,

    y: -8,

    filter: "blur(3px)",

    transition: {
      duration: 0.25,

      ease: TALA_EASE.exit,
    },
  },
};

const editorialEyebrow: Variants = {
  hidden: {
    opacity: 0,

    x: -12,

    letterSpacing: "0.12em",
  },

  visible: {
    opacity: 1,

    x: 0,

    letterSpacing: "0.28em",

    transition: {
      duration: 0.65,

      ease: TALA_EASE.editorial,
    },
  },

  exit: {
    opacity: 0,

    x: 5,

    transition: TALA_TRANSITIONS.exit,
  },
};

const editorialTitle: Variants = {
  hidden: {
    opacity: 0,

    y: 36,

    clipPath: "inset(0 0 100% 0)",
  },

  visible: {
    opacity: 1,

    y: 0,

    clipPath: "inset(0 0 0% 0)",

    transition: {
      duration: 0.95,

      ease: TALA_EASE.editorial,
    },
  },

  exit: {
    opacity: 0,

    y: -15,

    transition: TALA_TRANSITIONS.exit,
  },
};

const editorialDescription: Variants = {
  hidden: {
    opacity: 0,

    y: 16,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.65,

      delay: 0.12,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    y: -5,

    transition: TALA_TRANSITIONS.exit,
  },
};

/* ============================================================
   09. IMAGE VARIANTS
   ============================================================ */

const imageReveal: Variants = {
  hidden: {
    opacity: 0,

    scale: 1.035,
  },

  visible: {
    opacity: 1,

    scale: 1,

    transition: {
      duration: 1.05,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    scale: 1.015,

    transition: {
      duration: 0.4,

      ease: TALA_EASE.exit,
    },
  },
};

const imageZoom: Variants = {
  rest: {
    scale: 1,
  },

  hover: {
    scale: 1.045,

    transition: {
      duration: 0.85,

      ease: TALA_EASE.luxury,
    },
  },

  tap: {
    scale: 0.99,

    transition: TALA_TRANSITIONS.fast,
  },
};

const imageZoomSubtle: Variants = {
  rest: {
    scale: 1,
  },

  hover: {
    scale: 1.025,

    transition: {
      duration: 0.7,

      ease: TALA_EASE.luxury,
    },
  },
};

const imagePan: Variants = {
  rest: {
    scale: 1,

    x: 0,
  },

  hover: {
    scale: 1.04,

    x: -4,

    transition: {
      duration: 1,

      ease: TALA_EASE.luxury,
    },
  },
};

/* ============================================================
   10. HERO VARIANTS
   ============================================================ */

const heroImage: Variants = {
  initial: {
    opacity: 0,

    scale: 1.04,
  },

  animate: {
    opacity: 1,

    scale: 1,

    transition: {
      opacity: {
        duration: 0.7,

        ease: TALA_EASE.luxury,
      },

      scale: {
        duration: 1.25,

        ease: TALA_EASE.luxury,
      },
    },
  },

  exit: {
    opacity: 0,

    scale: 1.015,

    transition: {
      duration: 0.45,

      ease: TALA_EASE.exit,
    },
  },
};

const heroContent: Variants = {
  initial: {
    opacity: 0,

    y: 24,
  },

  animate: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.7,

      ease: TALA_EASE.editorial,

      staggerChildren: 0.1,

      delayChildren: 0.08,
    },
  },

  exit: {
    opacity: 0,

    y: -10,

    transition: {
      duration: 0.25,

      ease: TALA_EASE.exit,
    },
  },
};

const heroEyebrow: Variants = {
  initial: {
    opacity: 0,

    x: -12,
  },

  animate: {
    opacity: 1,

    x: 0,

    transition: {
      duration: 0.55,

      ease: TALA_EASE.editorial,
    },
  },

  exit: {
    opacity: 0,

    x: 5,

    transition: TALA_TRANSITIONS.exit,
  },
};

const heroTitle: Variants = {
  initial: {
    opacity: 0,

    y: 28,
  },

  animate: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.8,

      ease: TALA_EASE.editorial,

      delay: 0.08,
    },
  },

  exit: {
    opacity: 0,

    y: -8,

    transition: TALA_TRANSITIONS.exit,
  },
};

const heroCTA: Variants = {
  initial: {
    opacity: 0,

    y: 14,
  },

  animate: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.6,

      ease: TALA_EASE.luxury,

      delay: 0.22,
    },
  },

  exit: {
    opacity: 0,

    y: 5,

    transition: TALA_TRANSITIONS.exit,
  },
};

/* ============================================================
   11. STAGGER SYSTEM
   ============================================================ */

const staggerContainer: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      staggerChildren: 0.09,

      delayChildren: 0.08,
    },
  },

  exit: {
    opacity: 0,

    transition: {
      staggerChildren: 0.035,

      staggerDirection: -1,
    },
  },
};

const staggerFast: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      staggerChildren: 0.045,

      delayChildren: 0.03,
    },
  },
};

const staggerSlow: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      staggerChildren: 0.13,

      delayChildren: 0.12,
    },
  },
};

const staggerItem: Variants = {
  hidden: {
    opacity: 0,

    y: 20,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.6,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    y: -8,

    transition: TALA_TRANSITIONS.exit,
  },
};

const staggerItemSoft: Variants = {
  hidden: {
    opacity: 0,

    y: 10,
  },

  visible: {
    opacity: 1,

    y: 0,

    transition: TALA_TRANSITIONS.smooth,
  },
};

/* ============================================================
   12. PRODUCT CARD INTERACTIONS
   ============================================================ */

const productCard: Variants = {
  rest: {
    y: 0,
  },

  hover: {
    y: -4,

    transition: {
      duration: 0.35,

      ease: TALA_EASE.luxury,
    },
  },

  tap: {
    y: -1,

    scale: 0.995,

    transition: TALA_TRANSITIONS.fast,
  },
};

const productImage: Variants = {
  rest: {
    scale: 1,
  },

  hover: {
    scale: 1.035,

    transition: {
      duration: 0.8,

      ease: TALA_EASE.luxury,
    },
  },
};

const productDetails: Variants = {
  rest: {
    y: 0,

    opacity: 1,
  },

  hover: {
    y: -2,

    opacity: 1,

    transition: TALA_TRANSITIONS.smooth,
  },
};

const productQuickAction: Variants = {
  rest: {
    opacity: 0,

    y: 8,
  },

  hover: {
    opacity: 1,

    y: 0,

    transition: TALA_TRANSITIONS.fast,
  },
};

/* ============================================================
   13. BUTTON INTERACTIONS
   ============================================================ */

const button: Variants = {
  rest: {
    scale: 1,

    y: 0,
  },

  hover: {
    scale: 1.015,

    y: -2,

    transition: TALA_TRANSITIONS.fast,
  },

  tap: {
    scale: 0.975,

    y: 0,

    transition: TALA_TRANSITIONS.instant,
  },
};

const buttonIcon: Variants = {
  rest: {
    x: 0,

    y: 0,
  },

  hover: {
    x: 3,

    y: -3,

    transition: TALA_TRANSITIONS.fast,
  },
};

const buttonUnderline: Variants = {
  rest: {
    scaleX: 0,
  },

  hover: {
    scaleX: 1,

    transition: TALA_TRANSITIONS.smooth,
  },
};

/* ============================================================
   14. NAVIGATION AND MENUS
   ============================================================ */

const menuContainer: Variants = {
  closed: {
    opacity: 0,

    transition: {
      duration: 0.2,

      when: "afterChildren",
    },
  },

  open: {
    opacity: 1,

    transition: {
      duration: 0.3,

      staggerChildren: 0.055,

      delayChildren: 0.06,
    },
  },
};

const menuItem: Variants = {
  closed: {
    opacity: 0,

    x: -12,
  },

  open: {
    opacity: 1,

    x: 0,

    transition: TALA_TRANSITIONS.smooth,
  },
};

const dropdown: Variants = {
  closed: {
    opacity: 0,

    y: -8,

    scale: 0.99,

    transition: TALA_TRANSITIONS.exit,
  },

  open: {
    opacity: 1,

    y: 0,

    scale: 1,

    transition: TALA_TRANSITIONS.fast,
  },
};

const drawer: Variants = {
  closed: {
    x: "100%",

    transition: {
      duration: 0.35,

      ease: TALA_EASE.exit,
    },
  },

  open: {
    x: 0,

    transition: {
      duration: 0.55,

      ease: TALA_EASE.luxury,
    },
  },
};

const drawerOverlay: Variants = {
  closed: {
    opacity: 0,

    transition: {
      duration: 0.25,
    },
  },

  open: {
    opacity: 1,

    transition: {
      duration: 0.35,
    },
  },
};

/* ============================================================
   15. MODALS AND DIALOGS
   ============================================================ */

const modalOverlay: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      duration: 0.25,
    },
  },

  exit: {
    opacity: 0,

    transition: {
      duration: 0.2,
    },
  },
};

const modalContent: Variants = {
  hidden: {
    opacity: 0,

    y: 18,

    scale: 0.975,
  },

  visible: {
    opacity: 1,

    y: 0,

    scale: 1,

    transition: {
      duration: 0.4,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    y: 10,

    scale: 0.985,

    transition: TALA_TRANSITIONS.exit,
  },
};

/* ============================================================
   16. CART AND NOTIFICATIONS
   ============================================================ */

const toast: Variants = {
  hidden: {
    opacity: 0,

    y: 18,

    scale: 0.98,
  },

  visible: {
    opacity: 1,

    y: 0,

    scale: 1,

    transition: {
      duration: 0.4,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    y: 8,

    scale: 0.99,

    transition: {
      duration: 0.25,

      ease: TALA_EASE.exit,
    },
  },
};

const cartBadge: Variants = {
  initial: {
    opacity: 0,

    scale: 0.65,

    y: -4,
  },

  animate: {
    opacity: 1,

    scale: 1,

    y: 0,

    transition: {
      type: "spring",

      stiffness: 420,

      damping: 24,
    },
  },

  exit: {
    opacity: 0,

    scale: 0.7,

    y: -3,

    transition: TALA_TRANSITIONS.micro,
  },
};

const notificationIcon: Variants = {
  initial: {
    scale: 0.75,

    rotate: -8,
  },

  animate: {
    scale: 1,

    rotate: 0,

    transition: {
      type: "spring",

      stiffness: 360,

      damping: 18,
    },
  },
};

/* ============================================================
   17. ACCORDIONS AND CONTENT DISCLOSURE
   ============================================================ */

const accordionContent: Variants = {
  closed: {
    opacity: 0,

    height: 0,

    transition: {
      duration: 0.25,

      ease: TALA_EASE.exit,
    },
  },

  open: {
    opacity: 1,

    height: "auto",

    transition: {
      duration: 0.4,

      ease: TALA_EASE.luxury,
    },
  },
};

const accordionIcon: Variants = {
  closed: {
    rotate: 0,
  },

  open: {
    rotate: 45,

    transition: TALA_TRANSITIONS.fast,
  },
};

/* ============================================================
   18. PAGE TRANSITIONS
   ============================================================ */

const pageTransition: Variants = {
  initial: {
    opacity: 0,

    y: 8,
  },

  animate: {
    opacity: 1,

    y: 0,

    transition: {
      duration: 0.45,

      ease: TALA_EASE.luxury,
    },
  },

  exit: {
    opacity: 0,

    y: -5,

    transition: {
      duration: 0.2,

      ease: TALA_EASE.exit,
    },
  },
};

/* ============================================================
   19. MARQUEE AND CONTINUOUS MOTION
   ============================================================ */

const marquee: Variants = {
  rest: {
    x: 0,
  },

  animate: {
    x: "-50%",

    transition: {
      duration: 32,

      ease: "linear",

      repeat: Infinity,
    },
  },
};

const floating: Variants = {
  rest: {
    y: 0,
  },

  animate: {
    y: [-2, 2, -2],

    transition: {
      duration: 4,

      ease: "easeInOut",

      repeat: Infinity,
    },
  },
};

/* ============================================================
   20. DIVIDERS AND DECORATIVE ELEMENTS
   ============================================================ */

const lineReveal: Variants = {
  hidden: {
    scaleX: 0,

    opacity: 0,
  },

  visible: {
    scaleX: 1,

    opacity: 1,

    transition: {
      duration: 0.8,

      ease: TALA_EASE.luxury,
    },
  },
};

const verticalLineReveal: Variants = {
  hidden: {
    scaleY: 0,

    opacity: 0,
  },

  visible: {
    scaleY: 1,

    opacity: 1,

    transition: {
      duration: 0.8,

      ease: TALA_EASE.luxury,
    },
  },
};

const underlineReveal: Variants = {
  hidden: {
    scaleX: 0,

    transformOrigin: "left",
  },

  visible: {
    scaleX: 1,

    transition: {
      duration: 0.65,

      ease: TALA_EASE.luxury,
    },
  },
};

/* ============================================================
   21. CENTRAL VARIANT REGISTRY
   ============================================================ */

export const TALA_VARIANTS = {
  fade,
  fadeUp,
  fadeUpSmall,
  fadeDown,
  fadeLeft,
  fadeRight,

  scaleIn,
  scaleInSoft,
  scaleUp,

  editorialText,
  editorialEyebrow,
  editorialTitle,
  editorialDescription,

  imageReveal,
  imageZoom,
  imageZoomSubtle,
  imagePan,

  heroImage,
  heroContent,
  heroEyebrow,
  heroTitle,
  heroCTA,

  staggerContainer,
  staggerFast,
  staggerSlow,
  staggerItem,
  staggerItemSoft,

  productCard,
  productImage,
  productDetails,
  productQuickAction,

  button,
  buttonIcon,
  buttonUnderline,

  menuContainer,
  menuItem,
  dropdown,
  drawer,
  drawerOverlay,

  modalOverlay,
  modalContent,

  toast,
  cartBadge,
  notificationIcon,

  accordionContent,
  accordionIcon,

  pageTransition,

  marquee,
  floating,

  lineReveal,
  verticalLineReveal,
  underlineReveal,
} satisfies Record<string, Variants>;

/* ============================================================
   22. INTERACTION TARGETS
   ============================================================ */

export const TALA_HOVER = {
  subtle: {
    y: -2,

    transition: TALA_TRANSITIONS.fast,
  },

  lift: {
    y: -5,

    transition: TALA_TRANSITIONS.smooth,
  },

  scale: {
    scale: 1.025,

    transition: TALA_TRANSITIONS.smooth,
  },

  image: {
    scale: 1.045,

    transition: TALA_TRANSITIONS.image,
  },

  darken: {
    opacity: 0.82,

    transition: TALA_TRANSITIONS.fast,
  },
} satisfies Record<string, TargetAndTransition>;

export const TALA_TAP = {
  subtle: {
    scale: 0.985,

    transition: TALA_TRANSITIONS.instant,
  },

  button: {
    scale: 0.97,

    transition: TALA_TRANSITIONS.instant,
  },

  card: {
    scale: 0.992,

    transition: TALA_TRANSITIONS.instant,
  },
} satisfies Record<string, TargetAndTransition>;

/* ============================================================
   23. SPRING PRESETS
   ============================================================ */

export const TALA_SPRINGS = {
  soft: {
    type: "spring",

    stiffness: 180,

    damping: 25,
  },

  smooth: {
    type: "spring",

    stiffness: 260,

    damping: 28,
  },

  responsive: {
    type: "spring",

    stiffness: 360,

    damping: 26,
  },

  playful: {
    type: "spring",

    stiffness: 420,

    damping: 20,
  },
} satisfies Record<string, Transition>;

/* ============================================================
   24. STAGGER HELPERS
   ============================================================ */

export function getTalaStaggerDelay(
  index: number,
  step = 0.07,
  maximum = 0.42
): number {
  const safeIndex = Math.max(
    0,
    Math.floor(index)
  );

  return Math.min(
    safeIndex * step,
    maximum
  );
}

/* ============================================================
   25. REDUCED MOTION HELPERS
   ============================================================ */

export function getTalaDuration(
  duration: number,
  reducedMotion = false
): number {
  return reducedMotion ? 0 : duration;
}

export function getTalaTransition(
  transition: Transition,
  reducedMotion = false
): Transition {
  if (!reducedMotion) {
    return transition;
  }

  return {
    duration: 0,
  };
}

/* ============================================================
   26. RESPONSIVE MOTION HELPERS
   ============================================================ */

export function getTalaEntrance(
  reducedMotion = false
): Variants {
  if (reducedMotion) {
    return {
      hidden: {
        opacity: 1,
      },

      visible: {
        opacity: 1,

        transition: {
          duration: 0,
        },
      },
    };
  }

  return TALA_VARIANTS.fadeUp;
}

export function getTalaImageMotion(
  reducedMotion = false
): Variants {
  if (reducedMotion) {
    return {
      hidden: {
        opacity: 1,

        scale: 1,
      },

      visible: {
        opacity: 1,

        scale: 1,

        transition: {
          duration: 0,
        },
      },
    };
  }

  return TALA_VARIANTS.imageReveal;
}

/* ============================================================
   27. MOTION PRESET NAMES
   ============================================================ */

export type TalaMotionPreset =
  keyof typeof TALA_VARIANTS;

export type TalaTransitionPreset =
  keyof typeof TALA_TRANSITIONS;

export type TalaSpringPreset =
  keyof typeof TALA_SPRINGS;

/* ============================================================
   28. DEFAULT EXPORT
   ============================================================ */

const talaAnimations = {
  config: TALA_MOTION,

  ease: TALA_EASE,

  duration: TALA_DURATION,

  transitions: TALA_TRANSITIONS,

  viewport: TALA_VIEWPORT,

  variants: TALA_VARIANTS,

  hover: TALA_HOVER,

  tap: TALA_TAP,

  springs: TALA_SPRINGS,

  getStaggerDelay: getTalaStaggerDelay,

  getDuration: getTalaDuration,

  getTransition: getTalaTransition,

  getEntrance: getTalaEntrance,

  getImageMotion: getTalaImageMotion,
};

export default talaAnimations;
