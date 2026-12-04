
"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

type ResilientImageProps = {
  src?: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  fallbackClassName?: string;
  fallbackLabel?: string;
  timeoutMs?: number;
};

const DEFAULT_TIMEOUT = 20000;

function isValidImageSource(value?: string | null): boolean {
  if (!value || typeof value !== "string") {
    return false;
  }

  const source = value.trim();

  return (
    source.startsWith("/") ||
    /^https?:\/\//i.test(source)
  );
}

function ImagePlaceholder({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`
        absolute inset-0
        flex items-center justify-center
        overflow-hidden
        bg-gradient-to-br
        from-[#B9AEA1]
        via-[#777064]
        to-[#292923]
        ${className}
      `}
    >
      <div
        className="
          absolute -right-20 -top-20
          h-64 w-64 rounded-full
          border border-white/10
        "
      />

      <div
        className="
          absolute -bottom-24 -left-20
          h-72 w-72 rounded-full
          border border-white/10
        "
      />

      <div className="
        relative z-[1]
        flex flex-col
        items-center gap-3
        select-none
      ">
        <span className="
          font-serif
          text-4xl
          font-light
          tracking-[0.16em]
          text-white/70
        ">
          {label}
        </span>

        <span className="
          h-px w-8
          bg-[#D8ED83]/70
        " />

        <span className="
          text-[8px]
          tracking-[0.32em]
          text-white/40
        ">
          LUXURY FASHION
        </span>
      </div>

      <div className="
        pointer-events-none
        absolute inset-0
        animate-pulse
        bg-white/[0.025]
      " />
    </div>
  );
}

export default function ResilientImage({
  src,
  alt,
  sizes = "100vw",
  priority = false,
  className = "object-cover",
  fallbackClassName = "",
  fallbackLabel = "TALA",
  timeoutMs = DEFAULT_TIMEOUT,
}: ResilientImageProps) {
  const source = src?.trim() || "";
  const validSource = isValidImageSource(source);

  const [failed, setFailed] = useState(!validSource);
  const [loaded, setLoaded] = useState(false);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const clearImageTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    setFailed(!validSource);
    setLoaded(false);

    clearImageTimeout();

    if (!validSource) {
      return;
    }

    timeoutRef.current = setTimeout(() => {
      setFailed(true);
      setLoaded(false);
      timeoutRef.current = null;
    }, Math.max(5000, timeoutMs));

    return clearImageTimeout;
  }, [
    source,
    validSource,
    timeoutMs,
    clearImageTimeout,
  ]);

  const handleLoad = useCallback(() => {
    clearImageTimeout();
    setLoaded(true);
    setFailed(false);
  }, [clearImageTimeout]);

  const handleError = useCallback(() => {
    clearImageTimeout();
    setLoaded(false);
    setFailed(true);
  }, [clearImageTimeout]);

  if (!validSource || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`
          absolute inset-0
          overflow-hidden
          ${fallbackClassName}
        `}
      >
        <ImagePlaceholder
          label={fallbackLabel}
        />
      </div>
    );
  }

  return (
    <div className="
      absolute inset-0
      overflow-hidden
      bg-[#292923]
    ">
      {!loaded && (
        <ImagePlaceholder
          label={fallbackLabel}
        />
      )}

      <Image
        key={source}
        src={source}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        quality={82}
        onLoad={handleLoad}
        onError={handleError}
        className={`
          ${className}
          transition-[opacity,transform]
          duration-500
          ease-out
          ${
            loaded
              ? "scale-100 opacity-100"
              : "scale-[1.015] opacity-0"
          }
        `}
      />
    </div>
  );
}
