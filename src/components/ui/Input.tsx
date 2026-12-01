
import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
  wrapperClassName?: string;
};

export default function Input({
  id,
  label,
  hint,
  error,
  className,
  wrapperClassName,
  disabled,
  ...props
}: InputProps) {
  const inputId = id || props.name;

  return (
    <div className={cn("w-full", wrapperClassName)}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-2 block text-[10px] font-medium uppercase tracking-[0.16em] text-[#625B52]"
        >
          {label}
        </label>
      )}

      <input
        id={inputId}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={
          error
            ? `${inputId}-error`
            : hint
              ? `${inputId}-hint`
              : undefined
        }
        className={cn(
          "min-h-12 w-full border bg-[#FBF9F5] px-4 py-3 text-sm text-[#292620]",
          "border-[#DED7CC] placeholder:text-[#A49B90]",
          "outline-none transition-colors duration-200",
          "focus:border-[#92785E] focus:ring-1 focus:ring-[#92785E]/20",
          "disabled:cursor-not-allowed disabled:bg-[#EEEAE4] disabled:opacity-60",
          error && "border-[#A65E54] focus:border-[#A65E54]",
          className
        )}
        {...props}
      />

      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-2 text-xs text-[#A65E54]"
        >
          {error}
        </p>
      )}

      {!error && hint && (
        <p
          id={`${inputId}-hint`}
          className="mt-2 text-xs text-[#827D75]"
        >
          {hint}
        </p>
      )}
    </div>
  );
}

