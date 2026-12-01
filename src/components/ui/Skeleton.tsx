
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  width?: string | number;
  height?: string | number;
  rounded?: "none" | "sm" | "md" | "lg" | "full";
};

const roundedStyles = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  full: "rounded-full",
};

export default function Skeleton({
  width,
  height,
  rounded = "md",
  className,
  style,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-[#E7E1D8]",
        roundedStyles[rounded],
        className
      )}
      style={{
        width: width ?? "100%",
        height: height ?? "1rem",
        ...style,
      }}
      {...props}
    />
  );
}

export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  const safeLines = Math.max(
    1,
    Math.min(Math.floor(lines), 12)
  );

  return (
    <div
      className={cn("flex flex-col gap-3", className)}
      aria-hidden="true"
    >
      {Array.from({ length: safeLines }, (_, index) => (
        <Skeleton
          key={index}
          height="0.75rem"
          width={index === safeLines - 1 ? "65%" : "100%"}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn("flex flex-col gap-4", className)}
      aria-hidden="true"
    >
      <Skeleton className="aspect-[3/4] w-full" />
      <Skeleton height="0.75rem" width="65%" />
      <Skeleton height="0.75rem" width="40%" />
    </div>
  );
}

