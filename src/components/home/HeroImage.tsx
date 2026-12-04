
"use client";

import { getImageProps } from "next/image";
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { cn } from "@/lib/utils";

/* ============================================================
   TALA — HERO IMAGE ENGINE
   Responsive image delivery
   Automatic recovery
   Mobile and desktop fallback
   Loading timeout protection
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

type ImageState = {
  key: string;
  loaded: boolean;
  failed: boolean;
  mobileFailed: boolean;
  attempt: number;
};

const IMAGE_WIDTH = 1920;
const IMAGE_HEIGHT = 1280;
const IMAGE_QUALITY = 82;
const IMAGE_SIZES = "100vw";

const MOBILE_BREAKPOINT = "(max-width: 767px)";

const IMAGE_TIMEOUT = 15000;
const MAX_IMAGE_RETRIES = 1;
const FALLBACK_TIMEOUT = 12000;

const HERO_BACKGROUND =
  "bg-[radial-gradient(ellipse_at_72%_24%,#777064_0%,#403B35_48%,#24221F_100%)]";

const EMPTY_STATE: ImageState = {
  key: "",
  loaded: false,
  failed: false,
  mobileFailed: false,
  attempt: 0,
};

/* ============================================================
   01. SAFE IMAGE PROPS
   ============================================================ */

function getSafeImageProps(src: string) {
  if (!src) return null;

  try {
    return getImageProps({
      src,
      alt: "",
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      quality: IMAGE_QUALITY,
      sizes: IMAGE_SIZES,
    }).props;
  } catch (error) {
    console.error("TALA hero image configuration error:", error);
    return null;
  }
}

/* ============================================================
   02. FALLBACK IMAGE
   ============================================================ */

function HeroFallback({
  alt,
  fallback,
  className,
  imageClassName,
  priority,
}: HeroFallbackProps) {
  const fallbackUrl =
    typeof fallback === "string"
      ? fallback.trim()
      : "";

  const [failedUrl, setFailedUrl] = useState("");
  const [loadedUrl, setLoadedUrl] = useState("");

  const fallbackFailed =
    !fallbackUrl || failedUrl === fallbackUrl;

  const fallbackLoaded =
    loadedUrl === fallbackUrl;

  useEffect(() => {
    if (!fallbackUrl || fallbackFailed || fallbackLoaded) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setFailedUrl(fallbackUrl);
    }, FALLBACK_TIMEOUT);

    return () => window.clearTimeout(timeout);
  }, [
    fallbackUrl,
    fallbackFailed,
    fallbackLoaded,
  ]);

  const handleFallbackError = useCallback(() => {
    if (!fallbackUrl) return;

    setFailedUrl(fallbackUrl);
  }, [fallbackUrl]);

  const handleFallbackLoad = useCallback(() => {
    if (!fallbackUrl) return;

    setLoadedUrl(fallbackUrl);
  }, [fallbackUrl]);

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
      {!fallbackFailed ? (
        <>
          <img
            src={fallbackUrl}
            alt={alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            draggable={false}
            onLoad={handleFallbackLoad}
            onError={handleFallbackError}
            className={cn(
              "absolute inset-0 h-full w-full",
              "object-cover object-center",
              imageClassName,
              !fallbackLoaded && "opacity-0"
            )}
          />

          {!fallbackLoaded && (
            <div
              aria-hidden="true"
              className="
                absolute inset-0
                flex items-center justify-center
              "
            >
              <TalaPlaceholder />
            </div>
          )}
        </>
      ) : (
        <TalaPlaceholder />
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
   03. TALA PLACEHOLDER
   ============================================================ */

function TalaPlaceholder() {
  return (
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
  );
}

/* ============================================================
   04. MAIN HERO IMAGE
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

  const sourceKey =
    `${imageSrc}::TALA::${mobileImageSrc}`;

  /* ----------------------------------------------------------
     SOURCE STATE
     ---------------------------------------------------------- */

  const [imageState, setImageState] =
    useState<ImageState>(EMPTY_STATE);

  const currentState =
    imageState.key === sourceKey
      ? imageState
      : EMPTY_STATE;

  const {
    loaded,
    failed,
    mobileFailed,
    attempt,
  } = currentState;

  /* ----------------------------------------------------------
     IMAGE GENERATION
     ---------------------------------------------------------- */

  const desktopImageProps =
    getSafeImageProps(imageSrc);

  const mobileImageProps =
    hasMobileImage && !mobileFailed
      ? getSafeImageProps(mobileImageSrc)
      : null;

  /* ----------------------------------------------------------
     STATE HELPERS
     ---------------------------------------------------------- */

  const handleLoad = useCallback(() => {
    setImageState({
      key: sourceKey,
      loaded: true,
      failed: false,
      mobileFailed: currentState.mobileFailed,
      attempt: currentState.attempt,
    });

    onLoad?.();
  }, [
    sourceKey,
    currentState.mobileFailed,
    currentState.attempt,
    onLoad,
  ]);

  const handleError = useCallback(() => {
    /*
     * Recovery 1:
     * Disable the mobile-specific image.
     * The browser will retry with desktop.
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
        attempt: 0,
      });

      return;
    }

    /*
     * Recovery 2:
     * Retry the current source once.
     */

    if (currentState.attempt < MAX_IMAGE_RETRIES) {
      setImageState({
        key: sourceKey,
        loaded: false,
        failed: false,
        mobileFailed: currentState.mobileFailed,
        attempt: currentState.attempt + 1,
      });

      return;
    }

    /*
     * Recovery 3:
     * Display the configured fallback.
     */

    setImageState({
      key: sourceKey,
      loaded: false,
      failed: true,
      mobileFailed: currentState.mobileFailed,
      attempt: currentState.attempt,
    });

    onError?.();
  }, [
    sourceKey,
    hasMobileImage,
    currentState.mobileFailed,
    currentState.attempt,
    onError,
  ]);

  /* ----------------------------------------------------------
     LOADING TIMEOUT
     ---------------------------------------------------------- */

  useEffect(() => {
    if (
      !imageSrc ||
      failed ||
      loaded ||
      !desktopImageProps
    ) {
      return;
    }

    const timeout = window.setTimeout(() => {
      handleError();
    }, IMAGE_TIMEOUT);

    return () => window.clearTimeout(timeout);
  }, [
    imageSrc,
    sourceKey,
    failed,
    loaded,
    attempt,
    mobileFailed,
    desktopImageProps?.src,
    handleError,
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
        alt={alt}
        fallback={fallback}
        priority={priority}
        className={className}
        imageClassName={imageClassName}
      />
    );
  }

  /* ==========================================================
     05. RESPONSIVE IMAGE RENDER
     ========================================================== */

  return (
    <div
      className={cn(
        "absolute inset-0 isolate",
        "overflow-hidden bg-[#24221F]",
        className
      )}
    >
      {/* BACKGROUND */}

      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          HERO_BACKGROUND
        )}
      />

      {/* IMAGE */}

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
          key={`${sourceKey}-${attempt}-${mobileFailed}`}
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

      {/* LOADING STATE */}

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
          <div
            className="
              flex flex-col
              items-center
              gap-3
            "
          >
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

      {/* IMAGE FINISH */}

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
