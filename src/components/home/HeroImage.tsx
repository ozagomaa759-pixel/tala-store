
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type HeroImageProps = {
  src: string;
  mobileSrc?: string | null;
  alt?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  fallback?: string;
  onLoad?: () => void;
  onError?: () => void;
};

const HERO_SIZES = "100vw";

function HeroFallback({
  alt,
  fallback,
  className,
  imageClassName,
  priority,
}: {
  alt: string;
  fallback?: string;
  className?: string;
  imageClassName?: string;
  priority: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "absolute inset-0 flex items-center justify-center overflow-hidden",
        "bg-[radial-gradient(ellipse_at_70%_25%,#777064_0%,#403B35_48%,#24221F_100%)]",
        className
      )}
    >
      {fallback ? (
        <img
          src={fallback}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          className={cn(
            "h-full w-full object-cover",
            imageClassName
          )}
        />
      ) : (
        <span className="text-sm font-light tracking-[0.42em] text-white/65">
          TALA
        </span>
      )}
    </div>
  );
}

export default function HeroImage({
  src,
  mobileSrc,
  alt = "TALA Luxury Fashion campaign",
  priority = false,
  className,
  imageClassName,
  fallback,
  onLoad,
  onError,
}: HeroImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const imageSrc = src?.trim() || "";
  const mobileImageSrc = mobileSrc?.trim() || "";

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [imageSrc, mobileImageSrc]);

  const handleLoad = () => {
    setLoaded(true);
    setFailed(false);
    onLoad?.();
  };

  const handleError = () => {
    setFailed(true);
    setLoaded(false);
    onError?.();
  };

  if (!imageSrc || failed) {
    return (
      <HeroFallback
        alt={alt}
        fallback={fallback}
        className={className}
        imageClassName={imageClassName}
        priority={priority}
      />
    );
  }

  return (
    <div
      className={cn(
        "absolute inset-0 overflow-hidden bg-[#24221F]",
        className
      )}
    >
      {!loaded && (
        <div className="absolute inset-0 z-[1] flex items-center justify-center bg-[radial-gradient(ellipse_at_70%_25%,#777064_0%,#403B35_48%,#24221F_100%)]">
          <span className="animate-pulse text-sm font-light tracking-[0.42em] text-white/55">
            TALA
          </span>
        </div>
      )}

      <picture className="absolute inset-0 block h-full w-full">
        {mobileImageSrc && (
          <source
            media="(max-width: 767px)"
            srcSet={mobileImageSrc}
          />
        )}

        <Image
          src={imageSrc}
          alt={alt}
          fill
          priority={priority}
          sizes={HERO_SIZES}
          draggable={false}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            "object-cover object-center",
            "transition-[opacity,transform] duration-700 ease-out",
            loaded
              ? "scale-100 opacity-100"
              : "scale-[1.015] opacity-0",
            imageClassName
          )}
        />
      </picture>
    </div>
  );
}
