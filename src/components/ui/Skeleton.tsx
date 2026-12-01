
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  variant?: "text" | "circular" | "rectangular";
  width?: string | number;
  height?: string | number;
};

export default function Skeleton({
  variant = "rectangular",
  width,
  height,
  className,
  style,
  ...props
}: SkeletonProps) {
  const shapeClasses = {
    text: "h-4 w-full rounded-sm",
    circular: "aspect-square rounded-full",
    rectangular: "rounded-sm",
  };

  return (
    <div
      aria-hidden="true"
      {...props}
      className={cn(
        "animate-pulse bg-[#EAE4DB]",
        shapeClasses[variant],
        className
      )}
      style={{
        width: width ?? style?.width,
        height: height ?? style?.height,
        ...style,
      }}
    />
  );
}
