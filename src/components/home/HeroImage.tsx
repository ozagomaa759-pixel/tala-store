
"use client";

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

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src, mobileSrc]);

  const imageSrc = src?.trim();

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
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "absolute inset-0 flex items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_70%_25%,#777064_0%,#403B35_48%,#24221F_100%)]",
          className
        )}
      >
        {fallback ? (
          <img
            src={fallback}
            alt={alt}
            className={cn("h-full w-full object-cover", imageClassName)}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
          />
        ) : (
          <span className="text-sm font-light tracking-[0.42em] text-white/65">
            TALA
          </span>
        )}
      </div>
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
        {mobileSrc?.trim() && (
          <source
            media="(max-width: 767px)"
            srcSet={mobileSrc.trim()}
          />
        )}

        <img
          src={imageSrc}
          alt={alt}
          draggable={false}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            "h-full w-full object-cover object-center transition-[opacity,transform] duration-700 ease-out",
            loaded ? "scale-100 opacity-100" : "scale-[1.015] opacity-0",
            imageClassName
          )}
        />
      </picture>
    </div>
  );
}
