
"use client";

import {
  getImageProps,
} from "next/image";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* =========================================================
   TALA — HERO IMAGE ENGINE
   Responsive optimized image delivery
   Mobile and desktop art direction
   Progressive visual reveal
   Graceful fallback handling
   ========================================================= */

/* ---------------------------------------------------------
   TYPES
   --------------------------------------------------------- */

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

type HeroFallbackProps = {
  alt: string;
  fallback?: string;
  className?: string;
  imageClassName?: string;
  priority: boolean;
};

/* ---------------------------------------------------------
   IMAGE SETTINGS
   --------------------------------------------------------- */

const HERO_IMAGE_SIZES = "100vw";
const HERO_IMAGE_QUALITY = 82;

const HERO_IMAGE_WIDTH = 1920;
const HERO_IMAGE_HEIGHT = 1280;

const MOBILE_BREAKPOINT = "(max-width: 767px)";

const HERO_BACKGROUND =
  "bg-[radial-gradient(ellipse_at_72%_24%,#777064_0%,#403B35_48%,#24221F_100%)]";

/* =========================================================
   FALLBACK VIEW
   ========================================================= */

function HeroFallback({
  alt,
  fallback,
  className,
  imageClassName,
  priority,
}: HeroFallbackProps) {
  const [fallbackFailed, setFallbackFailed] =
    useState(false);

  useEffect(() => {
    setFallbackFailed(false);
  }, [fallback]);

  const showFallback =
    Boolean(fallback?.trim()) && !fallbackFailed;

  return (
    <div
      role="img"
      aria-label={alt}
      className={cn(
        "absolute inset-0 isolate overflow-hidden",
        "flex items-center justify-center",
        HERO_BACKGROUND,
        className
      )}
    >
      {showFallback ? (
        <img
          src={fallback}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          draggable={false}
          onError={() => setFallbackFailed(true)}
          className={cn(
            "absolute inset-0 h-full w-full",
            "object-cover object-center",
            imageClassName
          )}
        />
      ) : (
        <div
          aria-hidden="true"
          className="
            flex flex-col
            items-center
            gap-3
            select-none
          "
        >
          <span
            className="
              text-[13px]
              font-light
              tracking-[0.48em]
              text-white/70
            "
          >
            TALA
          </span>

          <span className="h-px w-8 bg-[#D8ED83]/70" />

          <span
            className="
              text-[8px]
              tracking-[0.3em]
              text-white/35
            "
          >
            LUXURY FASHION
          </span>
        </div>
      )}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          bg-black/[0.06]
        "
      />
    </div>
  );
}

/* =========================================================
   MAIN HERO IMAGE
   ========================================================= */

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
  /* -------------------------------------------------------
     SOURCE NORMALIZATION
     ------------------------------------------------------- */

  const imageSrc =
    typeof src === "string"
      ? src.trim()
      : "";

  const mobileImageSrc =
    typeof mobileSrc === "string"
      ? mobileSrc.trim()
      : "";

  /* -------------------------------------------------------
     IMAGE STATE
     ------------------------------------------------------- */

  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mobileFailed, setMobileFailed] = useState(false);

  /* -------------------------------------------------------
     SOURCE CHANGE RESET
     ------------------------------------------------------- */

  useEffect(() => {
    setLoaded(false);
    setFailed(false);
    setMobileFailed(false);
  }, [imageSrc, mobileImageSrc]);

  /* -------------------------------------------------------
     OPTIMIZED DESKTOP IMAGE
     ------------------------------------------------------- */

  const desktopImageProps = imageSrc
    ? getImageProps({
        src: imageSrc,
        alt,
        width: HERO_IMAGE_WIDTH,
        height: HERO_IMAGE_HEIGHT,
        quality: HERO_IMAGE_QUALITY,
        sizes: HERO_IMAGE_SIZES,
      }).props
    : null;

  /* -------------------------------------------------------
     OPTIMIZED MOBILE IMAGE
     ------------------------------------------------------- */

  const mobileImageProps =
    mobileImageSrc && !mobileFailed
      ? getImageProps({
          src: mobileImageSrc,
          alt,
          width: HERO_IMAGE_WIDTH,
          height: HERO_IMAGE_HEIGHT,
          quality: HERO_IMAGE_QUALITY,
          sizes: HERO_IMAGE_SIZES,
        }).props
      : null;

  /* -------------------------------------------------------
     LOAD HANDLER
     ------------------------------------------------------- */

  const handleLoad = useCallback(() => {
    setLoaded(true);
    setFailed(false);

    onLoad?.();
  }, [onLoad]);

  /* -------------------------------------------------------
     ERROR HANDLER
     ------------------------------------------------------- */

  const handleError = useCallback(() => {
    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia(MOBILE_BREAKPOINT).matches;

    /*
      If the mobile campaign image fails,
      retry automatically with the desktop image.
    */

    if (
      isMobile &&
      mobileImageSrc &&
      !mobileFailed
    ) {
      setMobileFailed(true);
      setLoaded(false);
      return;
    }

    setFailed(true);
    setLoaded(false);

    onError?.();
  }, [
    mobileImageSrc,
    mobileFailed,
    onError,
  ]);

  /* -------------------------------------------------------
     FALLBACK CONDITION
     ------------------------------------------------------- */

  if (!imageSrc || failed || !desktopImageProps) {
    return (
      <HeroFallback
        alt={alt}
        fallback={fallback}
        priority={priority}
        className={className}
        imageClassName={imageClassName}
      />
    );
  }

  /* =======================================================
     IMAGE RENDER
     ======================================================= */

  return (
    <div
      className={cn(
        "absolute inset-0 isolate",
        "overflow-hidden bg-[#24221F]",
        className
      )}
    >
      {/* BACKGROUND WHILE IMAGE LOADS */}

      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          HERO_BACKGROUND
        )}
      />

      {/* RESPONSIVE OPTIMIZED IMAGE */}

      <picture
        className="
          absolute inset-0
          block h-full w-full
        "
      >
        {mobileImageProps?.srcSet && (
          <source
            media={MOBILE_BREAKPOINT}
            srcSet={mobileImageProps.srcSet}
            sizes={mobileImageProps.sizes}
          />
        )}

        <img
          {...desktopImageProps}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          draggable={false}
          onLoad={handleLoad}
          onError={handleError}
          className={cn(
            "absolute inset-0",
            "h-full w-full",
            "object-cover object-center",
            "transition-[opacity,transform]",
            "duration-700 ease-out",
            loaded
              ? "scale-100 opacity-100"
              : "scale-[1.012] opacity-0",
            imageClassName
          )}
        />
      </picture>

      {/* REFINED IMAGE LOADING INDICATOR */}

      {!loaded && (
        <div
          aria-hidden="true"
          className="
            pointer-events-none
            absolute inset-0 z-[2]
            flex items-center
            justify-center
          "
        >
          <div className="flex flex-col items-center gap-3">
            <span
              className="
                text-[11px]
                font-light
                tracking-[0.48em]
                text-white/50
              "
            >
              TALA
            </span>

            <span
              className="
                relative block
                h-px w-9
                overflow-hidden
                bg-white/15
              "
            >
              <span
                className="
                  absolute inset-y-0 left-0
                  w-full
                  origin-left
                  animate-pulse
                  bg-[#D8ED83]/80
                "
              />
            </span>
          </div>
        </div>
      )}

      {/* SUBTLE IMAGE FINISH */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0 z-[1]
          bg-gradient-to-b
          from-transparent
          via-transparent
          to-black/[0.035]
        "
      />
    </div>
  );
}
