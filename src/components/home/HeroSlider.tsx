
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

/* =========================================================
   TALA HERO SLIDER
   Modern Luxury × Gen Z
   ========================================================= */

/* ---------------------------------------------------------
   TYPES
   --------------------------------------------------------- */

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

type Direction = 1 | -1;

type SlideContent = {
  title: string;
  subtitle: string;
  description: string;
  button: string;
  link: string;
};

/* ---------------------------------------------------------
   CONSTANTS
   --------------------------------------------------------- */

const AUTOPLAY_DELAY = 3000;

const SWIPE_THRESHOLD = 48;

const DEFAULT_TITLE = "NOT HERE TO BLEND IN.";

const DEFAULT_SUBTITLE = "A DIFFERENT KIND OF EVERYDAY.";

const DEFAULT_DESCRIPTION =
  "Clothes with character. Details with intention. A style that speaks before you do.";

const DEFAULT_BUTTON = "DISCOVER THE COLLECTION";

const DEFAULT_LINK = "/collections/all-pieces";

const EASE = [0.22, 1, 0.36, 1] as const;

const TEXT_EASE = [0.16, 1, 0.3, 1] as const;

/* ---------------------------------------------------------
   HELPERS
   --------------------------------------------------------- */

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;

  return ((index % length) + length) % length;
}

function getSlideContent(
  slide: HeroSlide | undefined
): SlideContent {
  return {
    title: slide?.title?.trim() || DEFAULT_TITLE,
    subtitle: slide?.subtitle?.trim() || DEFAULT_SUBTITLE,
    description:
      slide?.description?.trim() || DEFAULT_DESCRIPTION,
    button: slide?.button_text?.trim() || DEFAULT_BUTTON,
    link: slide?.button_link?.trim() || DEFAULT_LINK,
  };
}

function getSlideKey(slide: HeroSlide | undefined): string {
  return slide?.id || "tala-default-hero";
}

function isExternalLink(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/* ---------------------------------------------------------
   ANIMATION VARIANTS
   --------------------------------------------------------- */

const imageVariants = {
  initial: {
    opacity: 0,
    scale: 1.035,
  },
  animate: {
    opacity: 1,
    scale: 1,
  },
  exit: {
    opacity: 0,
    scale: 1.012,
  },
};

const contentVariants = {
  initial: {
    opacity: 0,
    y: 22,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
  exit: {
    opacity: 0,
    y: -10,
  },
};

const eyebrowVariants = {
  initial: {
    opacity: 0,
    x: -12,
  },
  animate: {
    opacity: 1,
    x: 0,
  },
};

const buttonVariants = {
  initial: {
    opacity: 0,
    y: 12,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
};

/* =========================================================
   COMPONENT
   ========================================================= */

export default function HeroSlider({
  slides,
  cartCount,
  onOpenMenu,
  fallbackImage,
}: HeroSliderProps) {
  /* -------------------------------------------------------
     CORE STATE
     ------------------------------------------------------- */

  const reducedMotion = useReducedMotion();

  const progressControls = useAnimationControls();

  const [activeIndex, setActiveIndex] = useState(0);

  const [imageReady, setImageReady] = useState(false);

  const [imageFailed, setImageFailed] = useState(false);

  const [isHovered, setIsHovered] = useState(false);

  const [isFocused, setIsFocused] = useState(false);

  const [pageVisible, setPageVisible] = useState(true);

  const [direction, setDirection] = useState<Direction>(1);

  const [isManuallyChanging, setIsManuallyChanging] =
    useState(false);

  const pointerStart = useRef<{
    x: number;
    y: number;
    pointerId: number;
  } | null>(null);

  const timerRef = useRef<number | null>(null);

  const activeIndexRef = useRef(activeIndex);

  const slidesRef = useRef(slides);

  const mountedRef = useRef(true);

  /* -------------------------------------------------------
     DERIVED DATA
     ------------------------------------------------------- */

  const safeSlides = useMemo(() => {
    return slides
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

  const safeIndex = clampIndex(activeIndex, slideCount);

  const activeSlide = safeSlides[safeIndex];

  const activeKey = getSlideKey(activeSlide);

  const content = useMemo(
    () => getSlideContent(activeSlide),
    [activeSlide]
  );

  const isPaused =
    isHovered ||
    isFocused ||
    !pageVisible ||
    isManuallyChanging;

  const imageSource =
    activeSlide?.image_url?.trim() || fallbackImage || "";

  const mobileImageSource =
    activeSlide?.mobile_image_url?.trim() || null;

  /* -------------------------------------------------------
     KEEP REFS SYNCHRONIZED
     ------------------------------------------------------- */

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    slidesRef.current = safeSlides;
  }, [safeSlides]);

  /* -------------------------------------------------------
     COMPONENT LIFECYCLE
     ------------------------------------------------------- */

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  /* -------------------------------------------------------
     VISIBILITY DETECTION
     ------------------------------------------------------- */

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

  /* -------------------------------------------------------
     SLIDE INDEX SAFETY
     ------------------------------------------------------- */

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

  /* -------------------------------------------------------
     IMAGE STATE RESET
     ------------------------------------------------------- */

  useEffect(() => {
    setImageReady(!imageSource);
    setImageFailed(false);
    setIsManuallyChanging(false);

    progressControls.set({
      scaleX: 0,
    });
  }, [activeKey, imageSource, progressControls]);

  /* -------------------------------------------------------
     IMAGE READY HANDLER
     ------------------------------------------------------- */

  const handleImageLoad = useCallback(() => {
    if (!mountedRef.current) return;

    setImageReady(true);
    setImageFailed(false);
  }, []);

  /* -------------------------------------------------------
     IMAGE ERROR HANDLER
     ------------------------------------------------------- */

  const handleImageError = useCallback(() => {
    if (!mountedRef.current) return;

    setImageReady(true);
    setImageFailed(true);
  }, []);

  /* -------------------------------------------------------
     PRELOAD NEIGHBORING SLIDES
     ------------------------------------------------------- */

  useEffect(() => {
    if (slideCount < 2) return;

    const nextIndex = clampIndex(
      safeIndex + 1,
      slideCount
    );

    const previousIndex = clampIndex(
      safeIndex - 1,
      slideCount
    );

    const nextSlide = safeSlides[nextIndex];

    const previousSlide = safeSlides[previousIndex];

    let cancelled = false;

    const preloadNearbySlides = async () => {
      await Promise.allSettled([
        preloadHeroSlide(nextSlide),
        preloadHeroSlide(previousSlide),
      ]);

      if (cancelled) return;
    };

    void preloadNearbySlides();

    return () => {
      cancelled = true;
    };
  }, [safeIndex, safeSlides, slideCount]);

  /* -------------------------------------------------------
     PRELOAD THE NEXT SLIDE BEFORE AUTOPLAY
     ------------------------------------------------------- */

  const preloadNextSlide = useCallback(async () => {
    const currentSlides = slidesRef.current;

    if (currentSlides.length < 2) return false;

    const currentIndex = activeIndexRef.current;

    const nextIndex = clampIndex(
      currentIndex + 1,
      currentSlides.length
    );

    const nextSlide = currentSlides[nextIndex];

    return preloadHeroSlide(nextSlide);
  }, []);

  /* -------------------------------------------------------
     CLEAR TIMER
     ------------------------------------------------------- */

  const clearAutoplayTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  /* -------------------------------------------------------
     NAVIGATION
     ------------------------------------------------------- */

  const changeSlide = useCallback(
    (nextIndex: number, nextDirection: Direction) => {
      if (slideCount < 2) return;

      clearAutoplayTimer();

      const normalizedIndex = clampIndex(
        nextIndex,
        slideCount
      );

      if (normalizedIndex === activeIndexRef.current) {
        return;
      }

      setDirection(nextDirection);
      setIsManuallyChanging(true);
      setImageReady(false);
      setImageFailed(false);

      activeIndexRef.current = normalizedIndex;

      setActiveIndex(normalizedIndex);

      requestAnimationFrame(() => {
        if (mountedRef.current) {
          setIsManuallyChanging(false);
        }
      });
    },
    [clearAutoplayTimer, slideCount]
  );

  const goToNext = useCallback(() => {
    const currentIndex = activeIndexRef.current;

    changeSlide(currentIndex + 1, 1);
  }, [changeSlide]);

  const goToPrevious = useCallback(() => {
    const currentIndex = activeIndexRef.current;

    changeSlide(currentIndex - 1, -1);
  }, [changeSlide]);

  const goToSlide = useCallback(
    (index: number) => {
      const currentIndex = activeIndexRef.current;

      const nextDirection: Direction =
        index >= currentIndex ? 1 : -1;

      changeSlide(index, nextDirection);
    },
    [changeSlide]
  );

  /* -------------------------------------------------------
     AUTOPLAY
     Three seconds between ready slides.
     ------------------------------------------------------- */

  useEffect(() => {
    clearAutoplayTimer();

    if (!hasMultipleSlides) return;

    if (!imageReady) return;

    if (isPaused) return;

    timerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;

      const currentIndex = activeIndexRef.current;

      const nextIndex = clampIndex(
        currentIndex + 1,
        slidesRef.current.length
      );

      setDirection(1);
      setImageReady(false);
      setImageFailed(false);

      activeIndexRef.current = nextIndex;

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

  /* -------------------------------------------------------
     PROGRESS INDICATOR
     ------------------------------------------------------- */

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
        ease: "linear",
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

  /* -------------------------------------------------------
     KEYBOARD CONTROLS
     ------------------------------------------------------- */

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
    [goToNext, goToPrevious, hasMultipleSlides]
  );

  /* -------------------------------------------------------
     POINTER / SWIPE CONTROLS
     ------------------------------------------------------- */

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

      pointerStart.current = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
      };
    },
    [hasMultipleSlides]
  );

  const handlePointerUp = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const start = pointerStart.current;

      if (!start) return;

      pointerStart.current = null;

      if (start.pointerId !== event.pointerId) return;

      const differenceX = start.x - event.clientX;

      const differenceY = start.y - event.clientY;

      if (
        Math.abs(differenceX) < SWIPE_THRESHOLD ||
        Math.abs(differenceX) < Math.abs(differenceY)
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
    pointerStart.current = null;
  }, []);

  /* -------------------------------------------------------
     HOVER / FOCUS
     ------------------------------------------------------- */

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

  /* -------------------------------------------------------
     MANUAL PRELOAD
     ------------------------------------------------------- */

  useEffect(() => {
    if (!hasMultipleSlides) return;

    void preloadNextSlide();
  }, [activeIndex, hasMultipleSlides, preloadNextSlide]);

  /* -------------------------------------------------------
     ANIMATION SETTINGS
     ------------------------------------------------------- */

  const imageTransition = reducedMotion
    ? { duration: 0 }
    : {
        opacity: {
          duration: 0.55,
          ease: EASE,
        },
        scale: {
          duration: 1.2,
          ease: EASE,
        },
      };

  const textTransition = reducedMotion
    ? { duration: 0 }
    : {
        duration: 0.58,
        ease: TEXT_EASE,
      };

  /* -------------------------------------------------------
     CTA
     ------------------------------------------------------- */

  const ctaContent = (
    <>
      <span>{content.button}</span>

      <ArrowUpRight
        size={17}
        strokeWidth={1.3}
        className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
      />
    </>
  );

  /* =======================================================
     RENDER
     ======================================================= */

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
      className="group/hero relative isolate min-h-[720px] h-[100svh] max-h-[1100px] w-full overflow-hidden bg-[#24221F] text-white outline-none sm:min-h-[760px]"
    >
      {/* ---------------------------------------------------
          IMAGE LAYER
          --------------------------------------------------- */}

      <div className="absolute inset-0 z-0 overflow-hidden bg-[#24221F]">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={activeKey}
            variants={imageVariants}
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
              imageClassName={
                reducedMotion
                  ? "object-cover object-center"
                  : "object-cover object-center will-change-transform"
              }
            />

            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                initial={{
                  scale: 1.045,
                }}
                animate={{
                  scale: 1,
                }}
                transition={{
                  duration: 5.5,
                  ease: "linear",
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* -------------------------------------------------
            IMAGE LOADING DETAIL
            ------------------------------------------------- */}

        {!imageReady && (
          <div className="absolute inset-0 z-[2] flex items-center justify-center bg-[#292923]">
            <div className="flex flex-col items-center gap-4">
              <span className="text-[12px] font-light tracking-[0.48em] text-white/65">
                TALA
              </span>

              <span className="h-px w-10 overflow-hidden bg-white/15">
                <motion.span
                  initial={{
                    x: "-100%",
                  }}
                  animate={{
                    x: "100%",
                  }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="block h-full w-full bg-[#D8ED83]"
                />
              </span>
            </div>
          </div>
        )}

        {/* -------------------------------------------------
            IMAGE OVERLAYS
            ------------------------------------------------- */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-black/[0.16]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/35"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-transparent"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] [background-size:100px_100px]"
        />
      </div>

      {/* ---------------------------------------------------
          TOP NAVIGATION
          --------------------------------------------------- */}

      <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-5 pt-7 sm:px-10 md:px-16">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="group/menu flex h-11 w-11 items-center justify-center border border-white/45 bg-black/[0.04] text-white backdrop-blur-[2px] transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83]"
        >
          <Menu
            size={21}
            strokeWidth={1.35}
            className="transition-transform duration-300 group-hover/menu:rotate-[-8deg]"
          />
        </button>

        <Link
          href="/"
          aria-label="TALA home"
          className="relative text-[30px] font-light tracking-[0.34em] text-white transition-opacity duration-300 hover:opacity-75 sm:text-4xl"
        >
          TALA
        </Link>

        <Link
          href="/cart"
          aria-label={`Shopping bag, ${cartCount} items`}
          className="relative flex h-11 w-11 items-center justify-center border border-white/45 bg-black/[0.04] text-white backdrop-blur-[2px] transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83]"
        >
          <ShoppingBag
            size={20}
            strokeWidth={1.35}
          />

          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{
                  opacity: 0,
                  scale: 0.65,
                  y: -4,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  y: 0,
                }}
                exit={{
                  opacity: 0,
                  scale: 0.65,
                  y: -4,
                }}
                transition={{
                  duration: 0.2,
                  ease: EASE,
                }}
                className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#D8ED83] px-1 text-[10px] font-semibold text-[#24221F]"
              >
                {cartCount > 99 ? "99+" : cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </header>

      {/* ---------------------------------------------------
          MAIN CONTENT
          --------------------------------------------------- */}

      <div className="relative z-10 flex h-full min-h-[720px] flex-col justify-end px-6 pb-24 pt-32 sm:min-h-[760px] sm:px-10 sm:pb-28 md:px-16 lg:px-24">
        {/* EYEBROW */}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${activeKey}-eyebrow`}
            variants={eyebrowVariants}
            initial="initial"
            animate="animate"
            exit={{
              opacity: 0,
              x: -8,
            }}
            transition={textTransition}
            className="mb-6 flex items-center gap-3"
          >
            <span className="h-px w-9 bg-[#D8ED83]" />

            <p className="text-[9px] font-medium tracking-[0.3em] text-white/90 sm:text-[10px]">
              {content.subtitle}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* TITLE AND DESCRIPTION */}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${activeKey}-content`}
            variants={contentVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={textTransition}
            className="max-w-[1050px]"
          >
            <h1 className="max-w-[1000px] font-serif text-[clamp(3.5rem,10vw,9.2rem)] font-normal uppercase leading-[0.83] tracking-[-0.055em]">
              {content.title}
            </h1>

            <div className="mt-8 flex max-w-3xl flex-col gap-7 sm:mt-10 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-[340px] text-xs leading-7 text-white/80 sm:text-sm">
                {content.description}
              </p>

              {isExternalLink(content.link) ? (
                <a
                  href={content.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/cta inline-flex min-h-12 w-fit items-center gap-8 border border-white/75 px-6 text-[9px] font-medium tracking-[0.2em] text-white transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83]"
                >
                  {ctaContent}
                </a>
              ) : (
                <Link
                  href={content.link}
                  className="group/cta inline-flex min-h-12 w-fit items-center gap-8 border border-white/75 px-6 text-[9px] font-medium tracking-[0.2em] text-white transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83]"
                >
                  {ctaContent}
                </Link>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* -------------------------------------------------
            SLIDER ARROWS
            ------------------------------------------------- */}

        {hasMultipleSlides && (
          <div className="absolute right-6 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-2 sm:right-10 md:right-16">
            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous campaign"
              className="flex h-10 w-10 items-center justify-center border border-white/50 bg-black/10 text-white backdrop-blur-sm transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83] sm:h-12 sm:w-12"
            >
              <ChevronLeft
                size={21}
                strokeWidth={1.3}
              />
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next campaign"
              className="flex h-10 w-10 items-center justify-center border border-white/50 bg-black/10 text-white backdrop-blur-sm transition-all duration-300 hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83] sm:h-12 sm:w-12"
            >
              <ChevronRight
                size={21}
                strokeWidth={1.3}
              />
            </button>
          </div>
        )}

        {/* -------------------------------------------------
            BOTTOM CONTROLS
            ------------------------------------------------- */}

        <div className="absolute bottom-8 left-6 right-6 flex items-center justify-between sm:left-10 sm:right-10 md:left-16 md:right-16">
          {/* SCROLL INDICATOR */}

          <a
            href="#intro"
            className="group/scroll flex items-center gap-3 text-white/90 transition-opacity duration-300 hover:opacity-60"
          >
            <ArrowDown
              size={15}
              strokeWidth={1.2}
              className="transition-transform duration-300 group-hover/scroll:translate-y-1"
            />

            <span className="text-[8px] tracking-[0.22em]">
              SCROLL TO EXPLORE
            </span>
          </a>

          {/* SLIDE COUNTER */}

          {hasMultipleSlides && (
            <div className="flex items-center gap-3">
              <span className="min-w-5 text-right text-[10px] tabular-nums text-white">
                {String(safeIndex + 1).padStart(2, "0")}
              </span>

              {/* PROGRESS TRACK */}

              <div
                className="flex items-center gap-1.5"
                aria-label={`Campaign ${safeIndex + 1} of ${slideCount}`}
              >
                {safeSlides.map((slide, index) => {
                  const isActive = index === safeIndex;

                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => goToSlide(index)}
                      aria-label={`Show campaign ${index + 1}`}
                      aria-current={
                        isActive ? "true" : undefined
                      }
                      className="group/dot relative flex h-5 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8ED83]"
                    >
                      <span
                        className={`relative block h-[2px] overflow-hidden transition-all duration-300 ${
                          isActive
                            ? "w-8 bg-white/35"
                            : "w-4 bg-white/45 group-hover/dot:bg-white"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            initial={{
                              scaleX: 0,
                            }}
                            animate={progressControls}
                            style={{
                              transformOrigin: "left",
                            }}
                            className="absolute inset-0 bg-[#D8ED83]"
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>

              <span className="min-w-5 text-[10px] tabular-nums text-white/60">
                {String(slideCount).padStart(2, "0")}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ---------------------------------------------------
          ACCESSIBILITY STATUS
          --------------------------------------------------- */}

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

      {/* ---------------------------------------------------
          IMAGE FAILURE FALLBACK
          --------------------------------------------------- */}

      {imageFailed && (
        <span className="sr-only">
          Campaign image could not be loaded. Showing the
          available TALA fallback.
        </span>
      )}
    </section>
  );
}
