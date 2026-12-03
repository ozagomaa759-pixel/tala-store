
"use client";

import { useEffect } from "react";

type HeroSlide = {
  image_url: string;
  mobile_image_url: string | null;
};

type HeroPreloaderProps = {
  slides: HeroSlide[];
  activeIndex: number;
};

export default function HeroPreloader({
  slides,
  activeIndex,
}: HeroPreloaderProps) {
  useEffect(() => {
    if (slides.length < 2) return;

    const nextIndex = (activeIndex + 1) % slides.length;
    const previousIndex =
      (activeIndex - 1 + slides.length) % slides.length;

    const urls = new Set<string>();

    [slides[nextIndex], slides[previousIndex]].forEach((slide) => {
      if (slide?.image_url) urls.add(slide.image_url);
      if (slide?.mobile_image_url) urls.add(slide.mobile_image_url);
    });

    const images: HTMLImageElement[] = [];

    urls.forEach((url) => {
      const image = new window.Image();
      image.decoding = "async";
      image.src = url;
      images.push(image);

      if (typeof image.decode === "function") {
        image.decode().catch(() => {});
      }
    });

    return () => {
      images.forEach((image) => {
        image.onload = null;
        image.onerror = null;
      });
    };
  }, [slides, activeIndex]);

  return null;
}
