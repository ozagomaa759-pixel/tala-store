
"use client";

import { getImageProps } from "next/image";
import { useEffect } from "react";

/* ============================================================
   TALA — HERO IMAGE PRELOADER ENGINE
   Responsive image preparation
   Duplicate request protection
   Retry and timeout recovery
   Mobile-to-desktop fallback
   Browser cache coordination
   ============================================================ */

/* ============================================================
   01. TYPES
   ============================================================ */

export type HeroSlideImage = {
  image_url: string;
  mobile_image_url: string | null;
};

type ResponsiveImageSource = {
  url: string;
  src: string;
  srcSet: string;
  sizes: string;
};

type PreloadOptions = {
  priority?: "high" | "low";
  timeout?: number;
  retries?: number;
};

/* ============================================================
   02. CONFIGURATION
   ============================================================ */

const IMAGE_QUALITY = 82;
const IMAGE_WIDTH = 1920;
const IMAGE_HEIGHT = 1280;
const IMAGE_SIZES = "100vw";

const MOBILE_BREAKPOINT = "(max-width: 767px)";

const DEFAULT_TIMEOUT = 12000;
const DEFAULT_RETRIES = 1;

const heroImageCache = new Map<
  string,
  Promise<boolean>
>();

/* ============================================================
   03. SOURCE NORMALIZATION
   ============================================================ */

function normalizeImageUrl(
  url: string | null | undefined
): string {
  if (typeof url !== "string") return "";

  return url.trim();
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isMobileViewport(): boolean {
  if (!isBrowser()) return false;

  return window.matchMedia(
    MOBILE_BREAKPOINT
  ).matches;
}

/* ============================================================
   04. IMAGE SOURCE GENERATION
   ============================================================ */

function createResponsiveSource(
  url: string
): ResponsiveImageSource | null {
  const normalizedUrl = normalizeImageUrl(url);

  if (!normalizedUrl) return null;

  try {
    const props = getImageProps({
      src: normalizedUrl,
      alt: "",
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      quality: IMAGE_QUALITY,
      sizes: IMAGE_SIZES,
    }).props;

    if (!props.src) return null;

    return {
      url: normalizedUrl,
      src: props.src,
      srcSet: props.srcSet || "",
      sizes: props.sizes || IMAGE_SIZES,
    };
  } catch {
    return null;
  }
}

/* ============================================================
   05. SLIDE SOURCE SELECTION
   ============================================================ */

function getResponsiveImageSource(
  slide: HeroSlideImage | null | undefined
): ResponsiveImageSource | null {
  if (!slide) return null;

  const desktopUrl = normalizeImageUrl(
    slide.image_url
  );

  const mobileUrl = normalizeImageUrl(
    slide.mobile_image_url
  );

  const selectedUrl =
    isMobileViewport() && mobileUrl
      ? mobileUrl
      : desktopUrl;

  return createResponsiveSource(selectedUrl);
}

/* ============================================================
   06. SINGLE ATTEMPT
   ============================================================ */

function loadImageAttempt(
  source: ResponsiveImageSource,
  options: PreloadOptions
): Promise<boolean> {
  if (!isBrowser()) {
    return Promise.resolve(false);
  }

  return new Promise<boolean>((resolve) => {
    const image = new window.Image();

    let settled = false;

    const timeoutDuration =
      options.timeout ?? DEFAULT_TIMEOUT;

    let timeoutId: number | null = null;

    const cleanup = () => {
      image.onload = null;
      image.onerror = null;

      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const finish = (success: boolean) => {
      if (settled) return;

      settled = true;

      cleanup();

      resolve(success);
    };

    const decodeImage = async () => {
      try {
        if (typeof image.decode === "function") {
          await image.decode();
        }

        finish(image.naturalWidth > 0);
      } catch {
        /*
         * Some browsers may reject decode even when
         * the image is already available.
         */

        finish(image.naturalWidth > 0);
      }
    };

    image.decoding = "async";
    image.loading = "eager";

    image.fetchPriority =
      options.priority || "low";

    image.onload = () => {
      void decodeImage();
    };

    image.onerror = () => {
      finish(false);
    };

    timeoutId = window.setTimeout(() => {
      finish(false);
    }, timeoutDuration);

    /*
     * Set responsive candidates before src.
     * This allows the browser to select the
     * correct optimized image for this viewport.
     */

    if (source.srcSet) {
      image.srcset = source.srcSet;
    }

    image.sizes = source.sizes;

    image.src = source.src;

    /*
     * Handle cached images that completed before
     * the load event handler could be observed.
     */

    if (image.complete) {
      if (image.naturalWidth > 0) {
        void decodeImage();
      } else {
        finish(false);
      }
    }
  });
}

/* ============================================================
   07. RETRY ENGINE
   ============================================================ */

async function loadImageWithRetry(
  source: ResponsiveImageSource,
  options: PreloadOptions
): Promise<boolean> {
  const retries =
    Math.max(0, options.retries ?? DEFAULT_RETRIES);

  for (
    let attempt = 0;
    attempt <= retries;
    attempt += 1
  ) {
    const success = await loadImageAttempt(
      source,
      options
    );

    if (success) return true;
  }

  return false;
}

/* ============================================================
   08. CACHE-AWARE PRELOAD
   ============================================================ */

function preloadResponsiveSource(
  source: ResponsiveImageSource,
  options: PreloadOptions = {}
): Promise<boolean> {
  if (!isBrowser()) {
    return Promise.resolve(false);
  }

  const cacheKey = [
    source.url,
    source.src,
    source.srcSet,
    source.sizes,
  ].join("|");

  const existingRequest =
    heroImageCache.get(cacheKey);

  if (existingRequest) {
    return existingRequest;
  }

  const request = loadImageWithRetry(
    source,
    options
  ).then((success) => {
    /*
     * Successful requests stay cached.
     * Failed requests are removed so a later
     * slide visit can try again.
     */

    if (!success) {
      heroImageCache.delete(cacheKey);
    }

    return success;
  });

  heroImageCache.set(cacheKey, request);

  return request;
}

/* ============================================================
   09. PRELOAD SINGLE IMAGE
   ============================================================ */

export function preloadHeroImage(
  source: string | null | undefined,
  options: PreloadOptions = {}
): Promise<boolean> {
  const normalizedUrl = normalizeImageUrl(source);

  if (!normalizedUrl || !isBrowser()) {
    return Promise.resolve(false);
  }

  const responsiveSource =
    createResponsiveSource(normalizedUrl);

  if (!responsiveSource) {
    return Promise.resolve(false);
  }

  return preloadResponsiveSource(
    responsiveSource,
    options
  );
}

/* ============================================================
   10. PRELOAD SINGLE SLIDE
   ============================================================ */

export async function preloadHeroSlide(
  slide: HeroSlideImage | null | undefined
): Promise<boolean> {
  if (!slide || !isBrowser()) {
    return false;
  }

  const desktopUrl = normalizeImageUrl(
    slide.image_url
  );

  const mobileUrl = normalizeImageUrl(
    slide.mobile_image_url
  );

  const useMobileImage =
    isMobileViewport() &&
    Boolean(mobileUrl) &&
    mobileUrl !== desktopUrl;

  const selectedSource =
    getResponsiveImageSource(slide);

  if (!selectedSource) {
    return false;
  }

  const selectedLoaded =
    await preloadResponsiveSource(
      selectedSource,
      {
        priority: "low",
        timeout: DEFAULT_TIMEOUT,
        retries: DEFAULT_RETRIES,
      }
    );

  if (selectedLoaded) return true;

  /*
   * If the mobile-specific image fails,
   * try the desktop source as a recovery path.
   */

  if (useMobileImage && desktopUrl) {
    return preloadHeroImage(desktopUrl, {
      priority: "low",
      timeout: DEFAULT_TIMEOUT,
      retries: DEFAULT_RETRIES,
    });
  }

  return false;
}

/* ============================================================
   11. PRELOAD MULTIPLE SLIDES
   ============================================================ */

export async function preloadHeroSlides(
  slides: Array<
    HeroSlideImage | null | undefined
  >
): Promise<boolean[]> {
  if (!Array.isArray(slides)) return [];

  /*
   * Process in small batches to avoid creating
   * too many simultaneous image requests.
   */

  const results: boolean[] = [];

  const batchSize = 2;

  for (
    let index = 0;
    index < slides.length;
    index += batchSize
  ) {
    const batch = slides.slice(
      index,
      index + batchSize
    );

    const batchResults = await Promise.all(
      batch.map((slide) =>
        preloadHeroSlide(slide)
      )
    );

    results.push(...batchResults);
  }

  return results;
}

/* ============================================================
   12. NEXT SLIDE PRELOADER COMPONENT
   ============================================================ */

export function HeroPreloader({
  slides,
  activeIndex,
}: {
  slides: HeroSlideImage[];
  activeIndex: number;
}) {
  useEffect(() => {
    if (
      !isBrowser() ||
      !Array.isArray(slides) ||
      slides.length < 2
    ) {
      return;
    }

    const safeIndex =
      ((activeIndex % slides.length) +
        slides.length) %
      slides.length;

    const nextIndex =
      (safeIndex + 1) % slides.length;

    const nextSlide = slides[nextIndex];

    if (!nextSlide) return;

    let cancelled = false;

    const preloadNextSlide = () => {
      if (cancelled) return;

      void preloadHeroSlide(nextSlide);
    };

    const idleWindow = window as Window & {
      requestIdleCallback?: (
        callback: () => void,
        options?: { timeout: number }
      ) => number;

      cancelIdleCallback?: (
        id: number
      ) => void;
    };

    if (idleWindow.requestIdleCallback) {
      const idleId =
        idleWindow.requestIdleCallback(
          preloadNextSlide,
          { timeout: 1200 }
        );

      return () => {
        cancelled = true;

        idleWindow.cancelIdleCallback?.(idleId);
      };
    }

    const fallbackId = window.setTimeout(
      preloadNextSlide,
      250
    );

    return () => {
      cancelled = true;

      window.clearTimeout(fallbackId);
    };
  }, [slides, activeIndex]);

  return null;
}

/* ============================================================
   13. CACHE UTILITIES
   ============================================================ */

export function getHeroImageCacheSize(): number {
  return heroImageCache.size;
}

export function clearHeroImageCache(): void {
  heroImageCache.clear();
}

export function isHeroImageCached(
  source: string | null | undefined
): boolean {
  const normalizedUrl = normalizeImageUrl(source);

  if (!normalizedUrl) return false;

  for (const key of heroImageCache.keys()) {
    if (
      key.startsWith(`${normalizedUrl}|`) ||
      key.includes(`|${normalizedUrl}|`)
    ) {
      return true;
    }
  }

  return false;
}

/* ============================================================
   14. CACHE INSPECTION
   ============================================================ */

export function getHeroImageCacheEntries(): string[] {
  return Array.from(heroImageCache.keys());
}

/* ============================================================
   15. CACHE STATUS
   ============================================================ */

export function isHeroPreloaderAvailable(): boolean {
  return (
    isBrowser() &&
    typeof window.Image === "function"
  );
}
