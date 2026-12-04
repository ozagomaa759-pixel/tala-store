
"use client";

import {
  getImageProps,
} from "next/image";

import {
  useCallback,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* ============================================================
   TALA — HERO IMAGE ENGINE
   Responsive image delivery
   Mobile and desktop art direction
   Race-safe image state
   Automatic mobile-to-desktop fallback
   Graceful failure recovery
   ============================================================ */

/* ============================================================
   01. TYPES
   ============================================================ */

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

/* ============================================================
   02. IMAGE CONFIGURATION
   ============================================================ */

const HERO_IMAGE_SIZES = "100vw";

const HERO_IMAGE_QUALITY = 82;

const HERO_IMAGE_WIDTH = 1920;

const HERO_IMAGE_HEIGHT = 1280;

const MOBILE_BREAKPOINT = "(max-width: 767px)";

const HERO_BACKGROUND =
  "bg-[radial-gradient(ellipse_at_72%_24%,#777064_0%,#403B35_48%,#24221F_100%)]";

/* ============================================================
   03. IMAGE STATE
   ============================================================ */

type ImageState = {
  key: string;
  loaded: boolean;
  failed: boolean;
  mobileFailed: boolean;
};

const EMPTY_IMAGE_STATE: ImageState = {
  key: "",
  loaded: false,
  failed: false,
  mobileFailed: false,
};

/* ============================================================
   04. FALLBACK IMAGE
   ============================================================ */

function HeroFallback({
  alt,
  fallback,
  className,
  imageClassName,
  priority,
}: HeroFallbackProps) {
  const fallbackKey = fallback?.trim() || "";

  const [failedKey, setFailedKey] = useState("");

  const fallbackFailed =
    failedKey === fallbackKey;

  const showFallback =
    Boolean(fallbackKey) && !fallbackFailed;

  const handleFallbackError = useCallback(() => {
    setFailedKey(fallbackKey);
  }, [fallbackKey]);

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
          src={fallbackKey}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={priority ? "high" : "auto"}
          draggable={false}
          onError={handleFallbackError}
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

/* ============================================================
   05. MAIN HERO IMAGE
   ============================================================ */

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
  /* ----------------------------------------------------------
     SOURCE NORMALIZATION
     ---------------------------------------------------------- */

  const imageSrc =
    typeof src === "string"
      ? src.trim()
      : "";

  const mobileImageSrc =
    typeof mobileSrc === "string"
      ? mobileSrc.trim()
      : "";

  const hasMobileImage =
    Boolean(mobileImageSrc) &&
    mobileImageSrc !== imageSrc;

  /* ----------------------------------------------------------
     SOURCE IDENTITY
     ---------------------------------------------------------- */

  const sourceKey =
    `${imageSrc}::TALA::${mobileImageSrc}`;

  /* ----------------------------------------------------------
     RACE-SAFE STATE
     ---------------------------------------------------------- */

  const [imageState, setImageState] =
    useState<ImageState>(EMPTY_IMAGE_STATE);

  /*
   * State belongs to a specific pair of image URLs.
   *
   * If the slide changes, the previous state is ignored
   * immediately during render.
   *
   * This avoids resetting state in a passive effect
   * after a fast image has already loaded.
   */

  const currentState =
    imageState.key === sourceKey
      ? imageState
      : EMPTY_IMAGE_STATE;

  const loaded = currentState.loaded;

  const failed = currentState.failed;

  const mobileFailed =
    currentState.mobileFailed;

  /* ----------------------------------------------------------
     OPTIMIZED DESKTOP IMAGE
     ---------------------------------------------------------- */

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

  /* ----------------------------------------------------------
     OPTIMIZED MOBILE IMAGE
     ---------------------------------------------------------- */

  const mobileImageProps =
    hasMobileImage && !mobileFailed
      ? getImageProps({
          src: mobileImageSrc,
          alt,
          width: HERO_IMAGE_WIDTH,
          height: HERO_IMAGE_HEIGHT,
          quality: HERO_IMAGE_QUALITY,
          sizes: HERO_IMAGE_SIZES,
        }).props
      : null;

  /* ----------------------------------------------------------
     SUCCESS HANDLER
     ---------------------------------------------------------- */

  const handleLoad = useCallback(() => {
    setImageState({
      key: sourceKey,
      loaded: true,
      failed: false,
      mobileFailed:
        currentState.mobileFailed,
    });

    onLoad?.();
  }, [
    sourceKey,
    currentState.mobileFailed,
    onLoad,
  ]);

  /* ----------------------------------------------------------
     FAILURE HANDLER
     ---------------------------------------------------------- */

  const handleError = useCallback(() => {
    /*
     * First recovery:
     * if the mobile-specific image fails,
     * remove the mobile source and retry desktop.
     */

    if (
      hasMobileImage &&
      !currentState.mobileFailed
    ) {
      setImageState({
        key: sourceKey,
        loaded: false,
        failed: false,
        mobileFailed: true,
      });

      return;
    }

    /*
     * Final recovery:
     * show the configured fallback image.
     */

    setImageState({
      key: sourceKey,
      loaded: false,
      failed: true,
      mobileFailed:
        currentState.mobileFailed,
    });

    onError?.();
  }, [
    sourceKey,
    hasMobileImage,
    currentState.mobileFailed,
    onError,
  ]);

  /* ----------------------------------------------------------
     INVALID SOURCE / FINAL FAILURE
     ---------------------------------------------------------- */

  if (
    !imageSrc ||
    failed ||
    !desktopImageProps
  ) {
    return (
      <HeroFallback
        key={fallback || "tala-hero-fallback"}
        alt={alt}
        fallback={fallback}
        priority={priority}
        className={className}
        imageClassName={imageClassName}
      />
    );
  }

  /* ==========================================================
     06. RESPONSIVE IMAGE RENDER
     ========================================================== */

  return (
    <div
      className={cn(
        "absolute inset-0 isolate",
        "overflow-hidden bg-[#24221F]",
        className
      )}
    >
      {/* BACKGROUND WHILE LOADING */}

      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          HERO_BACKGROUND
        )}
      />

      {/* RESPONSIVE IMAGE */}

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

      {/* LOADING INDICATOR */}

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
          <div className="
            flex flex-col
            items-center gap-3
          ">
            <span className="
              text-[11px]
              font-light
              tracking-[0.48em]
              text-white/50
            ">
              TALA
            </span>

            <span className="
              relative block
              h-px w-9
              overflow-hidden
              bg-white/15
            ">
              <span className="
                absolute inset-y-0 left-0
                w-full
                origin-left
                animate-pulse
                bg-[#D8ED83]/80
              "/>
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
