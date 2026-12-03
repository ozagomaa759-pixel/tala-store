
"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type HeroImageProps = {
  src: string;
  alt?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  fallback?: string;
};

export default function HeroImage({
  src,
  alt = "TALA Luxury Fashion Collection",
  priority = false,
  className,
  imageClassName,
  sizes = "100vw",
  fallback,
}: HeroImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const imageSrc = src?.trim();

  if (!imageSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "relative h-full min-h-[300px] w-full overflow-hidden bg-[#292620]",
          className
        )}
      >
        {fallback && (
          <Image
            src={fallback}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
        )}

        {!fallback && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-sm tracking-[0.3em] text-[#F4F0E9]">
              TALA
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative h-full min-h-[300px] w-full overflow-hidden bg-[#292620]",
        className
      )}
    >
      {!loaded && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#292620]">
          <span className="animate-pulse text-sm tracking-[0.3em] text-[#F4F0E9]/60">
            TALA
          </span>
        </div>
      )}

      <Image
        src={imageSrc}
        alt={alt}
        fill
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        sizes={sizes}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          "object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          imageClassName
        )}
      />
    </div>
  );
}
