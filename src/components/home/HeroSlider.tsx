
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type {
  KeyboardEvent,
  PointerEvent,
} from "react";

import {
  AnimatePresence,
  motion,
  useAnimationControls,
  useReducedMotion,
} from "framer-motion";

import Link from "next/link";

import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Menu,
  ShoppingBag,
} from "lucide-react";

import HeroImage from "@/components/home/HeroImage";

import {
  preloadHeroSlide,
  type HeroSlideImage,
} from "@/components/home/HeroPreloader";

import {
  TALA_EASE,
  TALA_HOVER,
  TALA_TAP,
  TALA_TRANSITIONS,
  TALA_VARIANTS,
} from "@/lib/animations";

/* ============================================================
   TALA SIGNATURE HERO
   Central Motion System Integration
   Luxury Editorial × Modern Gen Z
   ============================================================ */

/* ============================================================
   01. TYPES
   ============================================================ */

export type HeroSlide = HeroSlideImage & {
  id: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  button_text: string | null;
  button_link: string | null;
  sort_order: number;
};

type HeroSliderProps = {
  slides: HeroSlide[];
  cartCount: number;
  onOpenMenu: () => void;
  fallbackImage?: string;
};

type SlideContent = {
  title: string;
  subtitle: string;
  description: string;
  button: string;
  link: string;
};

/* ============================================================
   02. HERO CONFIGURATION
   ============================================================ */

const AUTOPLAY_DELAY = 3000;
const SWIPE_THRESHOLD = 48;

const DEFAULT_CONTENT: SlideContent = {
  title: "NOT HERE TO BLEND IN.",
  subtitle: "A DIFFERENT KIND OF EVERYDAY.",
  description:
    "Clothes with character. Details with intention. A style that speaks before you do.",
  button: "DISCOVER THE COLLECTION",
  link: "/collections/all-pieces",
};

/* ============================================================
   03. HELPERS
   ============================================================ */

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;

  return ((index % length) + length) % length;
}

function getSlideKey(slide?: HeroSlide): string {
  return slide?.id || "tala-default-hero";
}

function getSlideContent(
  slide?: HeroSlide
): SlideContent {
  const button =
    slide?.button_text?.trim() ||
    DEFAULT_CONTENT.button;

  const configuredLink =
    slide?.button_link?.trim() ||
    DEFAULT_CONTENT.link;

  const isDiscoverCollection =
    /discover\s+(the\s+)?collection/i.test(button);

  return {
    title:
      slide?.title?.trim() ||
      DEFAULT_CONTENT.title,

    subtitle:
      slide?.subtitle?.trim() ||
      DEFAULT_CONTENT.subtitle,

    description:
      slide?.description?.trim() ||
      DEFAULT_CONTENT.description,

    button,

    link: isDiscoverCollection
      ? "/collections/all-pieces"
      : configuredLink,
  };
}

function isExternalLink(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/* ============================================================
   04. HERO COMPONENT
   ============================================================ */

export default function HeroSlider({
  slides,
  cartCount,
  onOpenMenu,
  fallbackImage,
}: HeroSliderProps) {
  /* ----------------------------------------------------------
     ACCESSIBILITY
     ---------------------------------------------------------- */

  const reducedMotion = useReducedMotion();

  /* ----------------------------------------------------------
     STATE
     ---------------------------------------------------------- */

  const [activeIndex, setActiveIndex] = useState(0);
  const [imageReady, setImageReady] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  /* ----------------------------------------------------------
     REFS
     ---------------------------------------------------------- */

  const activeIndexRef = useRef(0);
  const slidesRef = useRef<HeroSlide[]>([]);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const pointerStartRef = useRef<{
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);

  const progressControls = useAnimationControls();

  /* ----------------------------------------------------------
     NORMALIZE SLIDES
     ---------------------------------------------------------- */

  const safeSlides = useMemo(() => {
    return (slides || [])
      .filter(
        (slide) =>
          slide &&
          typeof slide.id === "string" &&
          typeof slide.image_url === "string" &&
          slide.image_url.trim().length > 0
      )
      .slice()
      .sort(
        (first, second) =>
          (first.sort_order || 0) -
          (second.sort_order || 0)
      );
  }, [slides]);

  const slideCount = safeSlides.length;
  const hasMultipleSlides = slideCount > 1;

  const safeIndex = clampIndex(
    activeIndex,
    slideCount
  );

  const activeSlide = safeSlides[safeIndex];
  const activeKey = getSlideKey(activeSlide);

  const content = useMemo(
    () => getSlideContent(activeSlide),
    [activeSlide]
  );

  const imageSource =
    activeSlide?.image_url?.trim() ||
    fallbackImage ||
    "";

  const mobileImageSource =
    activeSlide?.mobile_image_url?.trim() || null;

  const isPaused =
    isHovered ||
    isFocused ||
    !pageVisible;

  /* ----------------------------------------------------------
     KEEP REFERENCES CURRENT
     ---------------------------------------------------------- */

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    slidesRef.current = safeSlides;
  }, [safeSlides]);

  /* ----------------------------------------------------------
     LIFECYCLE
     ---------------------------------------------------------- */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  /* ----------------------------------------------------------
     PAGE VISIBILITY
     ---------------------------------------------------------- */

  useEffect(() => {
    const updateVisibility = () => {
      setPageVisible(
        document.visibilityState === "visible"
      );
    };

    updateVisibility();

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        updateVisibility
      );
    };
  }, []);

  /* ----------------------------------------------------------
     SLIDE COUNT SAFETY
     ---------------------------------------------------------- */

  useEffect(() => {
    if (slideCount === 0) {
      setActiveIndex(0);
      setImageReady(true);
      return;
    }

    if (activeIndex >= slideCount) {
      setActiveIndex(0);
    }
  }, [activeIndex, slideCount]);

  /* ----------------------------------------------------------
     IMAGE RESET
     ---------------------------------------------------------- */

  useEffect(() => {
    setImageReady(!imageSource);

    progressControls.stop();

    progressControls.set({
      scaleX: 0,
    });
  }, [
    activeKey,
    imageSource,
    progressControls,
  ]);

  /* ----------------------------------------------------------
     IMAGE EVENTS
     ---------------------------------------------------------- */

  const handleImageLoad = useCallback(() => {
    if (!mountedRef.current) return;

    setImageReady(true);
  }, []);

  const handleImageError = useCallback(() => {
    if (!mountedRef.current) return;

    setImageReady(true);
  }, []);

  /* ----------------------------------------------------------
     TIMER MANAGEMENT
     ---------------------------------------------------------- */

  const clearAutoplayTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /* ----------------------------------------------------------
     SLIDE NAVIGATION
     ---------------------------------------------------------- */

  const changeSlide = useCallback(
    (nextIndex: number) => {
      if (slideCount < 2) return;

      clearAutoplayTimer();

      const normalizedIndex = clampIndex(
        nextIndex,
        slideCount
      );

      if (
        normalizedIndex === activeIndexRef.current
      ) {
        return;
      }

      setImageReady(false);

      activeIndexRef.current = normalizedIndex;

      setActiveIndex(normalizedIndex);
    },
    [clearAutoplayTimer, slideCount]
  );

  const goToNext = useCallback(() => {
    changeSlide(activeIndexRef.current + 1);
  }, [changeSlide]);

  const goToPrevious = useCallback(() => {
    changeSlide(activeIndexRef.current - 1);
  }, [changeSlide]);

  const goToSlide = useCallback(
    (index: number) => {
      changeSlide(index);
    },
    [changeSlide]
  );

  /* ----------------------------------------------------------
     NEXT IMAGE PRELOAD
     ---------------------------------------------------------- */

  useEffect(() => {
    if (slideCount < 2) return;

    const nextIndex = clampIndex(
      safeIndex + 1,
      slideCount
    );

    const nextSlide = safeSlides[nextIndex];

    let cancelled = false;

    const preloadNext = () => {
      if (cancelled || !nextSlide) return;

      void preloadHeroSlide(nextSlide);
    };

    if (typeof window !== "undefined") {
      const idleWindow = window as Window & {
        requestIdleCallback?: (
          callback: () => void,
          options?: { timeout: number }
        ) => number;

        cancelIdleCallback?: (id: number) => void;
      };

      if (idleWindow.requestIdleCallback) {
        const idleId = idleWindow.requestIdleCallback(
          preloadNext,
          { timeout: 1200 }
        );

        return () => {
          cancelled = true;

          idleWindow.cancelIdleCallback?.(idleId);
        };
      }
    }

    const fallbackId = window.setTimeout(
      preloadNext,
      250
    );

    return () => {
      cancelled = true;

      window.clearTimeout(fallbackId);
    };
  }, [
    safeIndex,
    safeSlides,
    slideCount,
  ]);

  /* ----------------------------------------------------------
     AUTOPLAY
     Three seconds after the active image is ready.
     ---------------------------------------------------------- */

  useEffect(() => {
    clearAutoplayTimer();

    if (!hasMultipleSlides) return;
    if (!imageReady) return;
    if (isPaused) return;

    timerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;

      const nextIndex = clampIndex(
        activeIndexRef.current + 1,
        slidesRef.current.length
      );

      activeIndexRef.current = nextIndex;

      setImageReady(false);

      setActiveIndex(nextIndex);
    }, AUTOPLAY_DELAY);

    return clearAutoplayTimer;
  }, [
    activeIndex,
    clearAutoplayTimer,
    hasMultipleSlides,
    imageReady,
    isPaused,
  ]);

  /* ----------------------------------------------------------
     PROGRESS ANIMATION
     ---------------------------------------------------------- */

  useEffect(() => {
    progressControls.stop();

    if (!hasMultipleSlides || !imageReady) {
      progressControls.set({
        scaleX: 0,
      });

      return;
    }

    if (isPaused) return;

    progressControls.start({
      scaleX: 1,

      transition: {
        duration: AUTOPLAY_DELAY / 1000,
        ease: TALA_EASE.linear,
      },
    });

    return () => {
      progressControls.stop();
    };
  }, [
    activeIndex,
    hasMultipleSlides,
    imageReady,
    isPaused,
    progressControls,
  ]);

  /* ----------------------------------------------------------
     KEYBOARD NAVIGATION
     ---------------------------------------------------------- */

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (!hasMultipleSlides) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrevious();
      }
    },
    [
      goToNext,
      goToPrevious,
      hasMultipleSlides,
    ]
  );

  /* ----------------------------------------------------------
     POINTER / TOUCH SWIPE
     ---------------------------------------------------------- */

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!hasMultipleSlides) return;
      if (!event.isPrimary) return;

      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest("button, a")
      ) {
        return;
      }

      pointerStartRef.current = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
      };
    },
    [hasMultipleSlides]
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const start = pointerStartRef.current;

      if (!start) return;

      pointerStartRef.current = null;

      if (start.pointerId !== event.pointerId) {
        return;
      }

      const differenceX =
        start.x - event.clientX;

      const differenceY =
        start.y - event.clientY;

      if (
        Math.abs(differenceX) < SWIPE_THRESHOLD ||
        Math.abs(differenceX) <
          Math.abs(differenceY)
      ) {
        return;
      }

      if (differenceX > 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    },
    [goToNext, goToPrevious]
  );

  const handlePointerCancel = useCallback(() => {
    pointerStartRef.current = null;
  }, []);

  /* ----------------------------------------------------------
     HOVER AND FOCUS
     ---------------------------------------------------------- */

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
  }, []);

  /* ----------------------------------------------------------
     MOTION SETTINGS
     Central TALA motion presets are used throughout.
     ---------------------------------------------------------- */

  const motionTransition = reducedMotion
    ? { duration: 0 }
    : undefined;

  const imageTransition = reducedMotion
    ? { duration: 0 }
    : TALA_TRANSITIONS.hero;

  const ctaContent = (
    <>
      <span>{content.button}</span>

      <motion.span
        variants={TALA_VARIANTS.buttonIcon}
        className="shrink-0"
      >
        <ArrowUpRight
          size={17}
          strokeWidth={1.4}
        />
      </motion.span>
    </>
  );

  /* ============================================================
     05. RENDER
     ============================================================ */

  return (
    <section
      aria-label="TALA fashion campaign"
      aria-roledescription="carousel"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
      className="
        group/hero
        relative isolate
        h-[92svh]
        min-h-[650px]
        max-h-[980px]
        w-full
        overflow-hidden
        bg-[#24221F]
        text-white
        outline-none
        sm:min-h-[700px]
      "
    >
      {/* ========================================================
          BACKGROUND IMAGE
         ======================================================== */}

      <div className="
        absolute inset-0 z-0
        overflow-hidden
        bg-[#24221F]
      ">
        <AnimatePresence
          initial={false}
          mode="sync"
        >
          <motion.div
            key={activeKey}
            variants={TALA_VARIANTS.heroImage}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={imageTransition}
            className="absolute inset-0"
          >
            <HeroImage
              src={imageSource}
              mobileSrc={mobileImageSource}
              alt="TALA Luxury Fashion campaign"
              priority
              fallback={fallbackImage}
              onLoad={handleImageLoad}
              onError={handleImageError}
              imageClassName="
                object-cover
                object-center
                will-change-transform
              "
            />
          </motion.div>
        </AnimatePresence>

        {/* Cinematic contrast */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            bg-black/[0.12]
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            bg-gradient-to-t
            from-black/75
            via-black/10
            to-black/35
          "
        />

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            bg-gradient-to-r
            from-black/25
            via-transparent
            to-transparent
          "
        />

        {/* Subtle editorial texture */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0
            opacity-[0.035]
            [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)]
            [background-size:120px_120px]
          "
        />
      </div>

      {/* ========================================================
          TOP NAVIGATION
         ======================================================== */}

      <header className="
        absolute inset-x-0 top-0 z-30
        flex items-center justify-between
        px-5 pt-6
        sm:px-10 sm:pt-8
        md:px-16
      ">
        <motion.button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          whileHover={reducedMotion ? undefined : TALA_HOVER.subtle}
          whileTap={reducedMotion ? undefined : TALA_TAP.button}
          className="
            group/menu
            flex h-11 w-11
            items-center justify-center
            border border-white/45
            bg-black/[0.05]
            text-white
            backdrop-blur-sm
            transition-colors duration-300
            hover:border-[#D8ED83]
            hover:bg-[#D8ED83]
            hover:text-[#24221F]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#D8ED83]
          "
        >
          <Menu
            size={21}
            strokeWidth={1.35}
            className="
              transition-transform duration-300
              group-hover/menu:rotate-[-8deg]
            "
          />
        </motion.button>

        <Link
          href="/"
          aria-label="TALA home"
          className="
            text-[29px]
            font-light
            tracking-[0.34em]
            text-white
            transition-opacity duration-300
            hover:opacity-75
            sm:text-4xl
          "
        >
          TALA
        </Link>

        <motion.div
          whileHover={reducedMotion ? undefined : TALA_HOVER.subtle}
          whileTap={reducedMotion ? undefined : TALA_TAP.button}
        >
          <Link
            href="/cart"
            aria-label={`Shopping bag, ${cartCount} items`}
            className="
              relative
              flex h-11 w-11
              items-center justify-center
              border border-white/45
              bg-black/[0.05]
              text-white
              backdrop-blur-sm
              transition-colors duration-300
              hover:border-[#D8ED83]
              hover:bg-[#D8ED83]
              hover:text-[#24221F]
              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-[#D8ED83]
            "
          >
            <ShoppingBag
              size={20}
              strokeWidth={1.35}
            />

            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  variants={TALA_VARIANTS.cartBadge}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={motionTransition}
                  className="
                    absolute -right-2 -top-2
                    flex h-5 min-w-5
                    items-center justify-center
                    rounded-full
                    bg-[#D8ED83]
                    px-1
                    text-[10px]
                    font-semibold
                    text-[#24221F]
                  "
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </motion.div>
      </header>

      {/* ========================================================
          EDITORIAL CONTENT
         ======================================================== */}

      <div className="
        relative z-10
        flex h-full
        min-h-[650px]
        flex-col
        justify-end
        px-6
        pb-24
        pt-32
        sm:min-h-[700px]
        sm:px-10
        sm:pb-28
        md:px-16
        lg:px-24
      ">
        <AnimatePresence
          mode="wait"
          initial={false}
        >
          <motion.div
            key={`${activeKey}-content`}
            variants={TALA_VARIANTS.heroContent}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={motionTransition}
            className="max-w-[1050px]"
          >
            {/* Campaign eyebrow */}

            <motion.div
              variants={TALA_VARIANTS.heroEyebrow}
              className="
                mb-6
                flex items-center gap-3
              "
            >
              <span className="
                h-px w-9
                bg-[#D8ED83]
              " />

              <p className="
                text-[9px]
                font-medium
                tracking-[0.3em]
                text-white/90
                sm:text-[10px]
              ">
                {content.subtitle}
              </p>
            </motion.div>

            {/* Main campaign title */}

            <motion.h1
              variants={TALA_VARIANTS.heroTitle}
              className="
                max-w-[1000px]
                font-serif
                text-[clamp(3.5rem,10vw,9.2rem)]
                font-normal
                uppercase
                leading-[0.84]
                tracking-[-0.055em]
                text-white
                [text-wrap:balance]
              "
            >
              {content.title}
            </motion.h1>

            {/* Description and CTA */}

            <div className="
              mt-8
              flex max-w-3xl
              flex-col gap-7
              sm:mt-10
              sm:flex-row
              sm:items-end
              sm:justify-between
            ">
              <motion.p
                variants={TALA_VARIANTS.editorialDescription}
                className="
                  max-w-[340px]
                  text-xs
                  leading-7
                  text-white/80
                  sm:text-sm
                "
              >
                {content.description}
              </motion.p>

              <motion.div
                variants={TALA_VARIANTS.heroCTA}
                whileHover={
                  reducedMotion
                    ? undefined
                    : TALA_HOVER.subtle
                }
                whileTap={
                  reducedMotion
                    ? undefined
                    : TALA_TAP.button
                }
              >
                {isExternalLink(content.link) ? (
                  <a
                    href={content.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="
                      group/cta
                      inline-flex min-h-12
                      w-fit items-center gap-8
                      border border-white/75
                      px-6
                      text-[9px]
                      font-medium
                      tracking-[0.2em]
                      text-white
                      transition-all duration-300
                      hover:border-[#D8ED83]
                      hover:bg-[#D8ED83]
                      hover:text-[#24221F]
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#D8ED83]
                    "
                  >
                    {ctaContent}
                  </a>
                ) : (
                  <Link
                    href={content.link}
                    className="
                      group/cta
                      inline-flex min-h-12
                      w-fit items-center gap-8
                      border border-white/75
                      px-6
                      text-[9px]
                      font-medium
                      tracking-[0.2em]
                      text-white
                      transition-all duration-300
                      hover:border-[#D8ED83]
                      hover:bg-[#D8ED83]
                      hover:text-[#24221F]
                      focus-visible:outline-none
                      focus-visible:ring-2
                      focus-visible:ring-[#D8ED83]
                    "
                  >
                    {ctaContent}
                  </Link>
                )}
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* ======================================================
            SLIDER ARROWS
           ====================================================== */}

        {hasMultipleSlides && (
          <div className="
            absolute right-5 top-1/2 z-20
            flex -translate-y-1/2
            flex-col gap-2
            sm:right-10
            md:right-16
          ">
            <motion.button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous campaign"
              whileHover={
                reducedMotion
                  ? undefined
                  : TALA_HOVER.subtle
              }
              whileTap={
                reducedMotion
                  ? undefined
                  : TALA_TAP.button
              }
              className="
                flex h-10 w-10
                items-center justify-center
                border border-white/50
                bg-black/10
                text-white
                backdrop-blur-sm
                transition-colors duration-300
                hover:border-[#D8ED83]
                hover:bg-[#D8ED83]
                hover:text-[#24221F]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D8ED83]
                sm:h-12 sm:w-12
              "
            >
              <ChevronLeft
                size={21}
                strokeWidth={1.3}
              />
            </motion.button>

            <motion.button
              type="button"
              onClick={goToNext}
              aria-label="Next campaign"
              whileHover={
                reducedMotion
                  ? undefined
                  : TALA_HOVER.subtle
              }
              whileTap={
                reducedMotion
                  ? undefined
                  : TALA_TAP.button
              }
              className="
                flex h-10 w-10
                items-center justify-center
                border border-white/50
                bg-black/10
                text-white
                backdrop-blur-sm
                transition-colors duration-300
                hover:border-[#D8ED83]
                hover:bg-[#D8ED83]
                hover:text-[#24221F]
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#D8ED83]
                sm:h-12 sm:w-12
              "
            >
              <ChevronRight
                size={21}
                strokeWidth={1.3}
              />
            </motion.button>
          </div>
        )}

        {/* ======================================================
            BOTTOM BAR
           ====================================================== */}

        <div className="
          absolute bottom-8
          left-6 right-6
          flex items-center justify-between
          sm:left-10 sm:right-10
          md:left-16 md:right-16
        ">
          {/* Scroll indicator */}

          <motion.a
            href="#intro"
            whileHover={
              reducedMotion
                ? undefined
                : { y: 2 }
            }
            className="
              group/scroll
              flex items-center gap-3
              text-white/90
              transition-opacity duration-300
              hover:opacity-60
            "
          >
            <ArrowDown
              size={15}
              strokeWidth={1.2}
              className="
                transition-transform duration-300
                group-hover/scroll:translate-y-1
              "
            />

            <span className="
              text-[8px]
              tracking-[0.22em]
            ">
              SCROLL TO EXPLORE
            </span>
          </motion.a>

          {/* Campaign progress */}

          {hasMultipleSlides && (
            <div className="
              flex items-center gap-3
            ">
              <span className="
                min-w-5
                text-right
                text-[10px]
                tabular-nums
                text-white
              ">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>

              <div
                className="flex items-center gap-1.5"
                aria-label={`Campaign ${safeIndex + 1} of ${slideCount}`}
              >
                {safeSlides.map((slide, index) => {
                  const isActive =
                    index === safeIndex;

                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goToSlide(index)}
                      aria-label={`Show campaign ${index + 1}`}
                      aria-current={
                        isActive ? "true" : undefined
                      }
                      className="
                        group/dot
                        relative
                        flex h-5
                        items-center justify-center
                        focus-visible:outline-none
                        focus-visible:ring-2
                        focus-visible:ring-[#D8ED83]
                      "
                    >
                      <span className={`
                        relative block
                        h-[2px]
                        overflow-hidden
                        transition-all duration-300
                        ${
                          isActive
                            ? "w-8 bg-white/35"
                            : "w-4 bg-white/45 group-hover/dot:bg-white"
                        }
                      `}>
                        {isActive && (
                          <motion.span
                            initial={{
                              scaleX: 0,
                            }}
                            animate={progressControls}
                            transition={motionTransition}
                            style={{
                              transformOrigin: "left",
                            }}
                            className="
                              absolute inset-0
                              bg-[#D8ED83]
                            "
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="
                min-w-5
                text-[10px]
                tabular-nums
                text-white/60
              ">
                {String(slideCount).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          SCREEN READER STATUS
         ======================================================== */}

      <span
        className="sr-only"
        aria-live="polite"
        aria-atomic="true"
      >
        {`Campaign ${safeIndex + 1} of ${Math.max(
          slideCount,
          1
        )}. ${content.title}`}
      </span>
    </section>
  );
}
