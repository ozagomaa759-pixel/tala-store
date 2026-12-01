
import { cn } from "@/lib/utils";

type RatingProps = {
  value: number;
  count?: number;
  max?: number;
  showValue?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
};

export default function Rating({
  value,
  count,
  max = 5,
  showValue = false,
  size = "md",
  className,
}: RatingProps) {
  const safeMax = Number.isFinite(max)
    ? Math.min(Math.max(Math.floor(max), 1), 10)
    : 5;

  const safeValue = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), safeMax)
    : 0;

  const sizes = {
    sm: "text-xs",
    md: "text-sm",
    lg: "text-lg",
  };

  return (
    <div
      className={cn("inline-flex items-center gap-2", className)}
      aria-label={`Rating: ${safeValue} out of ${safeMax}`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: safeMax }, (_, index) => {
          const fill = Math.min(Math.max(safeValue - index, 0), 1);

          return (
            <span
              key={index}
              className={cn(
                "relative inline-block leading-none",
                sizes[size]
              )}
            >
              <span className="text-[#D9D1C6]">★</span>

              {fill > 0 && (
                <span
                  className="absolute inset-y-0 left-0 overflow-hidden text-[#92785E]"
                  style={{ width: `${fill * 100}%` }}
                >
                  ★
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

      {typeof count === "number" && (
        <span className="text-xs text-[#91877B]">
          ({Math.max(0, count)})
        </span>
      )}
    </div>
  );
}
