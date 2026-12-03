
"use client";

import { useEffect } from "react";

export type HeroSlideImage = {
  image_url: string;
  mobile_image_url: string | null;
};

const heroImageCache = new Map<string, Promise<boolean>>();

function normalizeImageUrl(url: string | null | undefined): string {
  return typeof url === "string" ? url.trim() : "";
}

export function preloadHeroImage(
  source: string | null | undefined
): Promise<boolean> {
  const url = normalizeImageUrl(source);

  if (!url) {
    return Promise.resolve(false);
  }

  const existingRequest = heroImageCache.get(url);

  if (existingRequest) {
    return existingRequest;
  }

  const request = new Promise<boolean>((resolve) => {
    const image = new window.Image();

    let settled = false;

    const finish = (success: boolean) => {
      if (settled) return;
      settled = true;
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
    image.onload = () => {
      void decodeImage();
    };

    image.onerror = () => {
      finish(false);
    };

    image.src = url;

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

export async function preloadHeroSlide(
  slide: HeroSlideImage | null | undefined
): Promise<boolean> {
  if (!slide) return false;

  const mobileUrl = normalizeImageUrl(slide.mobile_image_url);
  const desktopUrl = normalizeImageUrl(slide.image_url);

  const selectedUrl =
    typeof window !== "undefined" &&
    window.matchMedia("(max-width: 767px)").matches &&
    mobileUrl
      ? mobileUrl
      : desktopUrl;

  return preloadHeroImage(selectedUrl);
}

export async function preloadHeroSlides(
  slides: Array<HeroSlideImage | null | undefined>
): Promise<boolean[]> {
  return Promise.all(
    slides.map((slide) => preloadHeroSlide(slide))
  );
}

export function HeroPreloader({
  slides,
  activeIndex,
}: {
  slides: HeroSlideImage[];
  activeIndex: number;
}) {
  useEffect(() => {
    if (slides.length < 2) return;

    const nextIndex = (activeIndex + 1) % slides.length;
    const previousIndex =
      (activeIndex - 1 + slides.length) % slides.length;

    const nearbySlides = [
      slides[nextIndex],
      slides[previousIndex],
    ];

    nearbySlides.forEach((slide) => {
      void preloadHeroSlide(slide);
    });
  }, [slides, activeIndex]);

  return null;
}

export function getHeroImageCacheSize(): number {
  return heroImageCache.size;
}

export function clearHeroImageCache(): void {
  heroImageCache.clear();
}
