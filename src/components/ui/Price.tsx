
import { cn, formatPrice } from "@/lib/utils";

type PriceProps = {
  amount: number | string;
  compareAt?: number | string | null;
  currency?: string;
  className?: string;
  priceClassName?: string;
  compareClassName?: string;
  showCurrency?: boolean;
};

export default function Price({
  amount,
  compareAt,
  currency = "EGP",
  className,
  priceClassName,
  compareClassName,
  showCurrency = true,
}: PriceProps) {
  const currentPrice = Number(amount);
  const previousPrice = Number(compareAt);

  const hasValidPrice = Number.isFinite(currentPrice);
  const hasDiscount =
    compareAt !== null &&
    compareAt !== undefined &&
    Number.isFinite(previousPrice) &&
    previousPrice > currentPrice;

  const format = (value: number) =>
    showCurrency
      ? formatPrice(value, currency)
      : value.toLocaleString("en-EG", {
          maximumFractionDigits: 2,
        });

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span
        className={cn(
          "font-medium text-[#292620]",
          priceClassName
        )}
      >
        {hasValidPrice ? format(currentPrice) : "—"}
      </span>

      {hasDiscount && (
        <span
          className={cn(
            "text-xs text-[#91877B] line-through",
            compareClassName
          )}
        >
          {format(previousPrice)}
        </span>
      )}
    </div>
  );
}

