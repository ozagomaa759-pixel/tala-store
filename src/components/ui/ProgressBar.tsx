
import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  barClassName?: string;
};

export default function ProgressBar({
  value,
  max = 100,
  label,
  showValue = false,
  size = "md",
  className,
  barClassName,
}: ProgressBarProps) {
  const safeMax = Number.isFinite(max) && max > 0 ? max : 100;
  const safeValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;

  const percentage = (safeValue / safeMax) * 100;

  const heights = {
    sm: "h-1",
    md: "h-1.5",
    lg: "h-2.5",
  };

  return (
    <div className={cn("w-full", className)}>
      {(label || showValue) && (
        <div className="mb-2 flex items-center justify-between gap-3">
          {label && (
            <span className="text-xs text-[#625B52]">
              {label}
            </span>
          )}

          {showValue && (
            <span className="text-xs tabular-nums text-[#827D75]">
              {Math.round(percentage)}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-label={label || "Progress"}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={safeValue}
        className={cn(
          "w-full overflow-hidden bg-[#EAE4DB]",
          heights[size]
        )}
      >
        <div
          className={cn(
            "h-full bg-[#292620] transition-[width] duration-300 ease-out",
            barClassName
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

