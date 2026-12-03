
"use client";

import { useEffect } from "react";

/* =========================================================
   TALA — HERO IMAGE PRELOADER
   Intelligent, lightweight and failure-safe image loading
   ========================================================= */

export type HeroSlideImage = {
  image_url: string;
  mobile_image_url: string | null;
};

type ImageSource = {
  url: string;
  optimized: boolean;
};

/* =========================================================
   CONFIGURATION
   Keep these values synchronized with HeroImage.tsx
   and next.config.ts
   ========================================================= */

const IMAGE_QUALITY = 82;

const OPTIMIZED_DEVICE_SIZES = [
  360,
  390,
  430,
  540,
  640,
  750,
  828,
  1080,
  1200,
  1440,
  1920,
  2048,
] as const;

/* =========================================================
   REQUEST CACHE
   Successful requests stay cached.
   Failed requests are removed so they can be retried.
   ========================================================= */

const heroImageCache = new Map<string, Promise<boolean>>();

/* =========================================================
   URL UTILITIES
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

/* =========================================================
   DEVICE DETECTION
   ========================================================= */

function isMobileViewport(): boolean {
  if (!isBrowser()) return false;

  return window.matchMedia("(max-width: 767px)").matches;
}

function getOptimizedImageWidth(): number {
  if (!isBrowser()) return 1200;

  const viewportWidth = window.innerWidth || 1200;

  const pixelRatio = Math.min(
    Math.max(window.devicePixelRatio || 1, 1),
    2
  );

  const requiredWidth = Math.ceil(
    viewportWidth * pixelRatio
  );

  return (
    OPTIMIZED_DEVICE_SIZES.find(
      (size) => size >= requiredWidth
    ) ?? OPTIMIZED_DEVICE_SIZES[
      OPTIMIZED_DEVICE_SIZES.length - 1
    ]
  );
}

/* =========================================================
   NEXT IMAGE URL
   ========================================================= */

function getOptimizedImageUrl(source: string): string {
  const url = normalizeImageUrl(source);

  if (!url) return "";

  const params = new URLSearchParams({
    url,
    w: String(getOptimizedImageWidth()),
    q: String(IMAGE_QUALITY),
  });

  return `/_next/image?${params.toString()}`;
}

/* =========================================================
   RESPONSIVE SOURCE SELECTION
   ========================================================= */

function getSlideImageSource(
  slide: HeroSlideImage | null | undefined
): ImageSource {
  if (!slide) {
    return {
      url: "",
      optimized: false,
    };
  }

  const desktopUrl = normalizeImageUrl(
    slide.image_url
  );

  const mobileUrl = normalizeImageUrl(
    slide.mobile_image_url
  );

  if (isMobileViewport() && mobileUrl) {
    return {
      url: mobileUrl,
      optimized: false,
    };
  }

  if (!desktopUrl) {
    return {
      url: "",
      optimized: false,
    };
  }

  return {
    url: getOptimizedImageUrl(desktopUrl),
    optimized: true,
  };
}

/* =========================================================
   PRELOAD SINGLE IMAGE
   ========================================================= */

export function preloadHeroImage(
  source: string | null | undefined
): Promise<boolean> {
  const url = normalizeImageUrl(source);

  if (!url || !isBrowser()) {
    return Promise.resolve(false);
  }

  const cachedRequest = heroImageCache.get(url);

  if (cachedRequest) {
    return cachedRequest;
  }

  let request: Promise<boolean>;

  request = new Promise<boolean>((resolve) => {
    const image = new window.Image();

    let settled = false;

    const finish = (success: boolean) => {
      if (settled) return;

      settled = true;

      if (!success) {
        /*
         * Do not keep failed requests in the cache.
         * This allows a later attempt to retry the image.
         */
        if (heroImageCache.get(url) === request) {
          heroImageCache.delete(url);
        }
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

    /*
     * Preloaded images are secondary to the active hero.
     * Keep their browser priority low.
     */
    image.fetchPriority = "low";

    image.onload = () => {
      void decodeImage();
    };

    image.onerror = () => {
      finish(false);
    };

    image.src = url;

    /*
     * Handle images already available in browser cache.
     */
    if (image.complete) {
      if (image.naturalWidth > 0) {
        void decodeImage();
      } else {
        finish(false);
      }
    }
  });

  heroImageCache.set(url, request);

  return request;
}

/* =========================================================
   PRELOAD SINGLE SLIDE
   ========================================================= */

export async function preloadHeroSlide(
  slide: HeroSlideImage | null | undefined
): Promise<boolean> {
  if (!slide) return false;

  const selectedSource = getSlideImageSource(slide);

  if (!selectedSource.url) return false;

  return preloadHeroImage(selectedSource.url);
}

/* =========================================================
   PRELOAD MULTIPLE SLIDES
   ========================================================= */

export async function preloadHeroSlides(
  slides: Array<HeroSlideImage | null | undefined>
): Promise<boolean[]> {
  return Promise.all(
    slides.map((slide) => preloadHeroSlide(slide))
  );
}

/* =========================================================
   HERO PRELOADER COMPONENT
   Only preloads the next slide.
   Avoids unnecessary previous-slide downloads.
   ========================================================= */

export function HeroPreloader({
  slides,
  activeIndex,
}: {
  slides: HeroSlideImage[];
  activeIndex: number;
}) {
  useEffect(() => {
    if (slides.length < 2) return;

    const safeIndex =
      ((activeIndex % slides.length) + slides.length) %
      slides.length;

    const nextIndex = (safeIndex + 1) % slides.length;

    const nextSlide = slides[nextIndex];

    if (!nextSlide) return;

    let cancelled = false;

    const preloadNextSlide = () => {
      if (cancelled) return;

      void preloadHeroSlide(nextSlide);
    };

    /*
     * Let the active hero begin rendering first.
     * Then prepare the next slide.
     */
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
          preloadNextSlide,
          { timeout: 1200 }
        );

        return () => {
          cancelled = true;
          idleWindow.cancelIdleCallback?.(idleId);
        };
      }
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

/* =========================================================
   CACHE INSPECTION
   ========================================================= */

export function isHeroImageCached(
  source: string | null | undefined
): boolean {
  const url = normalizeImageUrl(source);

  if (!url) return false;

  return heroImageCache.has(url);
}
