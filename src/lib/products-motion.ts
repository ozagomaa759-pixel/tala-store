
/* ============================================================
   TALA — PRODUCTS MOTION ENGINE
   Luxury Editorial × Modern Gen Z

   Centralized motion presets for the products experience.

   Goals:
   - Smooth product discovery
   - Consistent editorial transitions
   - Lightweight grid animations
   - Refined modal interactions
   - Reusable motion across product components
   - Respect accessibility preferences
   ============================================================ */

import type {
  Transition,
  Variants,
  TargetAndTransition,
} from "framer-motion";

import {
  TALA_VARIANTS,
  TALA_TRANSITIONS,
  TALA_HOVER,
  TALA_TAP,
  TALA_VIEWPORT,
  TALA_VIEWPORT_EARLY,
} from "@/lib/animations";

/* ============================================================
   01. PRODUCTS MOTION CONFIGURATION
   ============================================================ */

export const TALA_PRODUCTS_MOTION_CONFIG = {
  name: "TALA Products Experience",

  version: "1.0.0",

  philosophy: "Luxury Editorial",

  performance: {
    useTransformForMovement: true,
    avoidLayoutAnimationByDefault: true,
    staggerVisibleItemsOnly: true,
    keepHoverEffectsSubtle: true,
  },

  timing: {
    gridStagger: 0.045,
    gridDelay: 0.03,
    cardEntrance: 0.35,
    modalEntrance: 0.4,
    imageTransition: 0.8,
    interaction: 0.25,
  },

  accessibility: {
    respectReducedMotion: true,
    avoidEssentialInformationInAnimation: true,
  },
} as const;

/* ============================================================
   02. PAGE ENTRANCE
   ============================================================ */

export const productsPageVariants: Variants =
  TALA_VARIANTS.staggerFast;

/* ============================================================
   03. PRODUCT GRID ENTRANCE
   ============================================================ */

export const productGridVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      staggerChildren:
        TALA_PRODUCTS_MOTION_CONFIG.timing.gridStagger,

      delayChildren:
        TALA_PRODUCTS_MOTION_CONFIG.timing.gridDelay,
    },
  },

  exit: {
    opacity: 0,

    transition: {
      duration: 0.18,
    },
  },
};

/* ============================================================
   04. PRODUCT ITEM ENTRANCE
   ============================================================ */

export const productItemVariants: Variants =
  TALA_VARIANTS.staggerItemSoft;

/* ============================================================
   05. PRODUCT CARD INTERACTION
   ============================================================ */

export const productCardVariants: Variants =
  TALA_VARIANTS.productCard;

export const productCardHover: TargetAndTransition =
  TALA_HOVER.subtle;

export const productCardTap: TargetAndTransition =
  TALA_TAP.card;

/* ============================================================
   06. PRODUCT IMAGE MOTION
   ============================================================ */

export const productImageVariants: Variants =
  TALA_VARIANTS.productImage;

export const productImageHover: TargetAndTransition =
  TALA_HOVER.image;

/* ============================================================
   07. PRODUCT DETAILS MOTION
   ============================================================ */

export const productDetailsVariants: Variants =
  TALA_VARIANTS.productDetails;

/* ============================================================
   08. QUICK ACTION MOTION
   ============================================================ */

export const productQuickActionVariants: Variants =
  TALA_VARIANTS.productQuickAction;

/* ============================================================
   09. QUICK VIEW MODAL
   ============================================================ */

export const productModalVariants: Variants =
  TALA_VARIANTS.modalContent;

export const productModalOverlayVariants: Variants =
  TALA_VARIANTS.modalOverlay;

/* ============================================================
   10. FILTER DRAWER
   ============================================================ */

export const productFilterDrawerVariants: Variants =
  TALA_VARIANTS.drawer;

export const productFilterOverlayVariants: Variants =
  TALA_VARIANTS.drawerOverlay;

/* ============================================================
   11. NOTIFICATIONS
   ============================================================ */

export const productNotificationVariants: Variants =
  TALA_VARIANTS.toast;

/* ============================================================
   12. BUTTON INTERACTIONS
   ============================================================ */

export const productButtonVariants: Variants =
  TALA_VARIANTS.button;

export const productButtonHover: TargetAndTransition =
  TALA_HOVER.subtle;

export const productButtonTap: TargetAndTransition =
  TALA_TAP.button;

/* ============================================================
   13. VIEWPORT SETTINGS
   ============================================================ */

export const productViewport = TALA_VIEWPORT;

export const productViewportEarly =
  TALA_VIEWPORT_EARLY;

/* ============================================================
   14. SHARED TRANSITIONS
   ============================================================ */

export const productTransitions = {
  instant: TALA_TRANSITIONS.instant,

  fast: TALA_TRANSITIONS.fast,

  smooth: TALA_TRANSITIONS.smooth,

  elegant: TALA_TRANSITIONS.elegant,

  image: TALA_TRANSITIONS.image,

  exit: TALA_TRANSITIONS.exit,
} satisfies Record<string, Transition>;

/* ============================================================
   15. REDUCED MOTION SUPPORT
   ============================================================ */

export function getProductsMotion(
  variants: Variants,
  reducedMotion: boolean
): Variants {
  if (!reducedMotion) {
    return variants;
  }

  return {
    hidden: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
    },

    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,

      transition: {
        duration: 0,
      },
    },

    initial: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
    },

    animate: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,

      transition: {
        duration: 0,
      },
    },

    exit: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,

      transition: {
        duration: 0,
      },
    },
  };
}

/* ============================================================
   16. REDUCED MOTION TRANSITION
   ============================================================ */

export function getProductsTransition(
  transition: Transition,
  reducedMotion: boolean
): Transition {
  if (!reducedMotion) {
    return transition;
  }

  return {
    duration: 0,
  };
}

/* ============================================================
   17. PRODUCT GRID KEY
   ============================================================ */

export function getProductGridKey(
  viewMode: "grid" | "list",
  category: string,
  sort: string
): string {
  return [
    viewMode,
    category,
    sort,
  ].join("-");
}

/* ============================================================
   18. SAFE STAGGER CALCULATION
   ============================================================ */

export function getProductStaggerDelay(
  index: number
): number {
  const safeIndex = Math.max(
    0,
    Math.floor(index)
  );

  return Math.min(
    safeIndex * 0.045,
    0.36
  );
}

/* ============================================================
   19. IMAGE TRANSITION SETTINGS
   ============================================================ */

export const productImageTransition: Transition =
  TALA_TRANSITIONS.image;

/* ============================================================
   20. DEFAULT EXPORT
   ============================================================ */

const talaProductsMotion = {
  config: TALA_PRODUCTS_MOTION_CONFIG,

  page: productsPageVariants,

  grid: productGridVariants,

  item: productItemVariants,

  card: productCardVariants,

  cardHover: productCardHover,

  cardTap: productCardTap,

  image: productImageVariants,

  imageHover: productImageHover,

  details: productDetailsVariants,

  quickAction: productQuickActionVariants,

  modal: productModalVariants,

  modalOverlay: productModalOverlayVariants,

  filterDrawer: productFilterDrawerVariants,

  filterOverlay: productFilterOverlayVariants,

  notification: productNotificationVariants,

  button: productButtonVariants,

  buttonHover: productButtonHover,

  buttonTap: productButtonTap,

  viewport: productViewport,

  viewportEarly: productViewportEarly,

  transitions: productTransitions,

  getMotion: getProductsMotion,

  getTransition: getProductsTransition,

  getGridKey: getProductGridKey,

  getStaggerDelay: getProductStaggerDelay,
};

export default talaProductsMotion;
