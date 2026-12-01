
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type RatingProps = {
  value: number;
  count?: number;
  max?: number;
  showValue?: boolean;
  showCount?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function Rating({
  value,
  count,
  max = 5,
  showValue = false,
  showCount = false,
  size = "md",
  className,
}: RatingProps) {
  const safeMax = Number.isFinite(max)
    ? Math.max(1, Math.min(Math.floor(max), 10))
    : 5;

  const safeValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;

  const sizes = {
    sm: "size-3",
    md: "size-4",
    lg: "size-5",
  };

  return (
    <div
      className={cn("inline-flex items-center gap-2", className)}
      aria-label={`Rating: ${safeValue} out of ${safeMax}`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: safeMax }, (_, index) => {
          const fill = Math.min(
            Math.max(safeValue - index, 0),
            1
          );

          return (
            <span
              key={index}
              className="relative inline-flex"
            >
              <Star
                className={cn(sizes[size], "text-[#D8D0C5]")}
                strokeWidth={1.5}
              />

              {fill > 0 && (
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star
                    className={cn(
                      sizes[size],
                      "fill-[#A58B70] text-[#A58B70]"
                    )}
                    strokeWidth={1.5}
                  />
                </span>
              )}
            </span>
          );
        })}
      </div>

      {showValue && (
        <span className="text-xs tabular-nums text-[#625B52]">
          {safeValue.toFixed(1)}
        </span>
      )}

      {showCount && count !== undefined && (
        <span className="text-xs text-[#827D75]">
          ({Math.max(0, count)})
        </span>
      )}
    </div>
  );
}

