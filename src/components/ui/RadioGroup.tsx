
import { useId } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type RadioOption = {
  label: ReactNode;
  value: string;
  description?: string;
  disabled?: boolean;
};

type RadioGroupProps = {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  label?: string;
  direction?: "vertical" | "horizontal";
  disabled?: boolean;
  className?: string;
  optionClassName?: string;
};

export default function RadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  name,
  label,
  direction = "vertical",
  disabled = false,
  className,
  optionClassName,
}: RadioGroupProps) {
  const generatedId = useId();
  const groupName = name || generatedId;
  const isControlled = value !== undefined;

  return (
    <fieldset
      className={cn("w-full", className)}
      disabled={disabled}
    >
      {label && (
        <legend className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-[#625B52]">
          {label}
        </legend>
      )}

      <div
        className={cn(
          "flex gap-3",
          direction === "horizontal" ? "flex-row flex-wrap" : "flex-col"
        )}
      >
        {options.map((option, index) => {
          const selectedValue = isControlled
            ? value
            : defaultValue;

          return (
            <label
              key={option.value}
              className={cn(
                "flex items-start gap-3",
                option.disabled || disabled
                  ? "cursor-not-allowed opacity-50"
                  : "cursor-pointer",
                optionClassName
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={isControlled ? value === option.value : undefined}
                defaultChecked={
                  !isControlled && index === 0
                    ? defaultValue === undefined
                    : !isControlled && defaultValue === option.value
                }
                disabled={disabled || option.disabled}
                onChange={() => onChange?.(option.value)}
                className="mt-0.5 size-4 shrink-0 accent-[#292620] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92785E] focus-visible:ring-offset-2"
              />

              <span className="flex flex-col gap-1">
                <span className="text-sm text-[#39352F]">
                  {option.label}
                </span>

                {option.description && (
                  <span className="text-xs leading-relaxed text-[#827D75]">
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

