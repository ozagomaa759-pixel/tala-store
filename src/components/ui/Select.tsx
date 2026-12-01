
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  wrapperClassName?: string;
};

export default function Select({
  id,
  label,
  hint,
  error,
  options,
  placeholder,
  className,
  wrapperClassName,
  disabled,
  ...props
}: SelectProps) {
  const selectId = id || props.name;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {label && (
        <label
          htmlFor={selectId}
          className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-[#625B52]"
        >
          {label}
        </label>
      )}

      <select
        id={selectId}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${selectId}-error`
            : hint
              ? `${selectId}-hint`
              : undefined
        }
        className={cn(
          "min-h-12 w-full appearance-none border bg-[#FBF9F5] px-4 py-3 pr-10 text-sm text-[#292620]",
          "border-[#DED7CC] outline-none transition-colors duration-200",
          "focus:border-[#92785E] focus:ring-1 focus:ring-[#92785E]/20",
          "disabled:cursor-not-allowed disabled:bg-[#EEEAE4] disabled:opacity-60",
          error && "border-[#A65E54]",
          className
        )}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.label}
          </option>
        ))}
      </select>

      {error && (
        <p
          id={`${selectId}-error`}
          role="alert"
          className="mt-2 text-xs text-[#A65E54]"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${selectId}-hint`}
          className="mt-2 text-xs text-[#827D75]"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

