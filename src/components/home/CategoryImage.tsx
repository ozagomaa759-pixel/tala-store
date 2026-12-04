
"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

type CategoryImageProps = {
  desktopSrc?: string | null;
  mobileSrc?: string | null;
  alt: string;
  sizes: string;
  className?: string;
};

type ImageStatus = "loading" | "loaded" | "failed";

export default function CategoryImage({
  desktopSrc,
  mobileSrc,
  alt,
  sizes,
  className = "",
}: CategoryImageProps) {
  const desktop = desktopSrc?.trim() || "";
  const mobile = mobileSrc?.trim() || "";

  const [isMobile, setIsMobile] = useState(false);
  const [mobileFailed, setMobileFailed] = useState(false);
  const [status, setStatus] = useState<ImageStatus>("loading");

  const selectedSource =
    isMobile && mobile && mobile !== desktop && !mobileFailed
      ? mobile
      : desktop;

  useEffect(() => {
    const media = window.matchMedia("(max-width: 767px)");

    const updateViewport = () => {
      setIsMobile(media.matches);
      setMobileFailed(false);
      setStatus("loading");
    };

    updateViewport();
    media.addEventListener("change", updateViewport);

    return () => {
      media.removeEventListener("change", updateViewport);
    };
  }, []);

  const handleLoad = useCallback(() => {
    setStatus("loaded");
  }, []);

  const handleError = useCallback(() => {
    if (
      isMobile &&
      selectedSource === mobile &&
      mobile &&
      desktop &&
      mobile !== desktop &&
      !mobileFailed
    ) {
      setMobileFailed(true);
      setStatus("loading");
      return;
    }

    setStatus("failed");
  }, [isMobile, selectedSource, mobile, desktop, mobileFailed]);

  useEffect(() => {
    setStatus("loading");
  }, [selectedSource]);

  if (!selectedSource || status === "failed") {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`
          absolute inset-0
          flex items-center justify-center
          bg-gradient-to-br
          from-[#A99B8B]
          via-[#777064]
          to-[#30332F]
          ${className}
        `}
      >
        <span className="text-[11px] font-light tracking-[0.42em] text-white/65">
          TALA
        </span>
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {status !== "loaded" && (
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
        key={selectedSource}
        src={selectedSource}
        alt={alt}
        fill
        sizes={sizes}
        loading="lazy"
        onLoad={handleLoad}
        onError={handleError}
        className={`
          object-cover
          transition-opacity
          duration-500
          ${status === "loaded" ? "opacity-100" : "opacity-0"}
        `}
      />
    </div>
  );
}
