
import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  label?: ReactNode;
  description?: string;
  wrapperClassName?: string;
};

export default function Checkbox({
  id,
  label,
  description,
  className,
  wrapperClassName,
  disabled,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const checkboxId = id || generatedId;

  return (
    <label
      htmlFor={checkboxId}
      className={cn(
        "flex w-fit items-start gap-3",
        disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        wrapperClassName
      )}
    >
      <input
        {...props}
        id={checkboxId}
        type="checkbox"
        disabled={disabled}
        className={cn(
          "mt-0.5 size-4 shrink-0 appearance-none border border-[#B9AA98]",
          "bg-[#FBF9F5] transition-colors duration-200",
          "checked:border-[#292620] checked:bg-[#292620]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92785E] focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed",
          "checked:bg-[linear-gradient(45deg,transparent_45%,white_45%,white_55%,transparent_55%),linear-gradient(-45deg,transparent_40%,white_40%,white_50%,transparent_50%)]",
          className
        )}
      />

      {(label || description) && (
        <span className="flex flex-col gap-1">
          {label && (
            <span className="text-sm text-[#39352F]">
              {label}
            </span>
          )}

          {description && (
            <span className="text-xs leading-relaxed text-[#827D75]">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
}

