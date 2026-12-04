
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

const DEFAULT_TIMEOUT = 15000;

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
    }, Math.max(3000, timeoutMs));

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
          flex items-center justify-center
          overflow-hidden
          bg-gradient-to-br
          from-[#B9AEA1]
          via-[#82796E]
          to-[#34352F]
          ${fallbackClassName}
        `}
      >
        <div
          aria-hidden="true"
          className="
            absolute -right-16 -top-16
            h-64 w-64 rounded-full
            border border-white/15
          "
        />

        <div
          aria-hidden="true"
          className="
            absolute -bottom-20 -left-16
            h-72 w-72 rounded-full
            border border-white/10
          "
        />

        <span
          className="
            relative z-[1]
            select-none
            font-serif
            text-5xl
            font-light
            tracking-[0.12em]
            text-white/65
          "
        >
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      {!loaded && (
        <div
          aria-hidden="true"
          className="
            absolute inset-0 z-[1]
            animate-pulse
            bg-gradient-to-br
            from-[#B9AEA1]
            to-[#777064]
          "
        />
      )}

      <Image
        key={source}
        src={source}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : "lazy"}
        onLoad={handleLoad}
        onError={handleError}
        className={`
          ${className}
          transition-opacity
          duration-500
          ${loaded ? "opacity-100" : "opacity-0"}
        `}
      />
    </div>
  );
}
