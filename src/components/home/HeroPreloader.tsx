
"use client";

import { getImageProps } from "next/image";
import { useEffect } from "react";

/* =========================================================
   TALA — HERO IMAGE PRELOADER
   Responsive Next.js image preloading
   Browser-selected image candidates
   Duplicate request protection
   Failure-safe cache
   ========================================================= */

/* ---------------------------------------------------------
   TYPES
   --------------------------------------------------------- */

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

/* ---------------------------------------------------------
   CONFIGURATION
   --------------------------------------------------------- */

const IMAGE_QUALITY = 82;
const IMAGE_WIDTH = 1920;
const IMAGE_HEIGHT = 1280;
const IMAGE_SIZES = "100vw";

const MOBILE_BREAKPOINT = "(max-width: 767px)";

/*
  Cache stores active and successful requests.
  Failed requests are removed so they can be retried.
*/

const heroImageCache = new Map<string, Promise<boolean>>();

/* =========================================================
   SOURCE HELPERS
   ========================================================= */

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

/* =========================================================
   RESPONSIVE IMAGE PROPS
   ========================================================= */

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

  if (!selectedUrl) return null;

  try {
    const imageProps = getImageProps({
      src: selectedUrl,
      alt: "",
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      quality: IMAGE_QUALITY,
      sizes: IMAGE_SIZES,
    }).props;

    if (!imageProps.src) return null;

    return {
      url: selectedUrl,
      src: imageProps.src,
      srcSet: imageProps.srcSet || "",
      sizes: imageProps.sizes || IMAGE_SIZES,
    };
  } catch {
    return null;
  }
}

/* =========================================================
   SINGLE IMAGE PRELOADER
   ========================================================= */

export function preloadHeroImage(
  source: string | null | undefined
): Promise<boolean> {
  const url = normalizeImageUrl(source);

  if (!url || !isBrowser()) {
    return Promise.resolve(false);
  }

  let optimizedSource: ResponsiveImageSource;

  try {
    const imageProps = getImageProps({
      src: url,
      alt: "",
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      quality: IMAGE_QUALITY,
      sizes: IMAGE_SIZES,
    }).props;

    optimizedSource = {
      url,
      src: imageProps.src,
      srcSet: imageProps.srcSet || "",
      sizes: imageProps.sizes || IMAGE_SIZES,
    };
  } catch {
    return Promise.resolve(false);
  }

  return preloadResponsiveSource(optimizedSource);
}

/* =========================================================
   RESPONSIVE REQUEST ENGINE
   ========================================================= */

function preloadResponsiveSource(
  source: ResponsiveImageSource
): Promise<boolean> {
  if (!isBrowser()) {
    return Promise.resolve(false);
  }

  const cacheKey = [
    source.url,
    source.srcSet,
    source.sizes,
  ].join("|");

  const cachedRequest = heroImageCache.get(cacheKey);

  if (cachedRequest) {
    return cachedRequest;
  }

  const request = new Promise<boolean>((resolve) => {
    const image = new window.Image();

    let settled = false;

    const finish = (success: boolean) => {
      if (settled) return;

      settled = true;

      if (!success) {
        heroImageCache.delete(cacheKey);
      }

      resolve(success);
    };

    const decodeImage = async () => {
      try {
        if (typeof image.decode === "function") {
          await image.decode();
        }

        finish(image.naturalWidth > 0);
      } catch {
        finish(image.naturalWidth > 0);
      }
    };

    image.decoding = "async";
    image.loading = "eager";
    image.fetchPriority = "low";

    image.onload = () => {
      void decodeImage();
    };

    image.onerror = () => {
      finish(false);
    };

    /*
      Match the responsive image configuration used
      by HeroImage. The browser selects the appropriate
      candidate based on viewport and device pixel ratio.
    */

    if (source.srcSet) {
      image.srcset = source.srcSet;
    }

    image.sizes = source.sizes;

    /*
      Set src after srcset and sizes so the browser
      can select the correct optimized candidate.
    */

    image.src = source.src;

    if (image.complete) {
      if (image.naturalWidth > 0) {
        void decodeImage();
      } else {
        finish(false);
      }
    }
  });

  heroImageCache.set(cacheKey, request);

  return request;
}

/* =========================================================
   SINGLE SLIDE PRELOADER
   ========================================================= */

export async function preloadHeroSlide(
  slide: HeroSlideImage | null | undefined
): Promise<boolean> {
  if (!slide || !isBrowser()) return false;

  const source = getResponsiveImageSource(slide);

  if (!source) return false;

  return preloadResponsiveSource(source);
}

/* =========================================================
   MULTIPLE SLIDES PRELOADER
   ========================================================= */

export async function preloadHeroSlides(
  slides: Array<
    HeroSlideImage | null | undefined
  >
): Promise<boolean[]> {
  return Promise.all(
    slides.map((slide) => preloadHeroSlide(slide))
  );
}

/* =========================================================
   HERO PRELOADER COMPONENT
   ========================================================= */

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
      slides.length < 2
    ) {
      return;
    }

    const safeIndex =
      ((activeIndex % slides.length) + slides.length) %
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

/* =========================================================
   CACHE UTILITIES
   ========================================================= */

export function getHeroImageCacheSize(): number {
  return heroImageCache.size;
}

export function clearHeroImageCache(): void {
  heroImageCache.clear();
}

export function isHeroImageCached(
  source: string | null | undefined
): boolean {
  const url = normalizeImageUrl(source);

  if (!url) return false;

  for (const key of heroImageCache.keys()) {
    if (key.startsWith(`${url}|`)) {
      return true;
    }
  }

  return false;
}
