
"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type DropdownItem = {
  label: string;
  value: string;
  disabled?: boolean;
  danger?: boolean;
};

type DropdownProps = {
  trigger: ReactNode;
  items: DropdownItem[];
  onSelect: (value: string) => void;
  align?: "left" | "right";
  className?: string;
  menuClassName?: string;
};

export default function Dropdown({
  trigger,
  items,
  onSelect,
  align = "right",
  className,
  menuClassName,
}: DropdownProps) {
  const [open, setOpen] = useState(false);

  function selectItem(value: string) {
    onSelect(value);
    setOpen(false);
  }

  return (
    <div className={cn("relative inline-block", className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92785E]"
      >
        {trigger}
        <span
          aria-hidden="true"
          className={cn(
            "text-xs transition-transform duration-200",
            open && "rotate-180"
          )}
        >
          ▾
        </span>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            className="fixed inset-0 z-40 cursor-default"
            onClick={() => setOpen(false)}
          />

          <div
            role="menu"
            className={cn(
              "absolute z-50 mt-2 min-w-44 border border-[#DED7CC] bg-[#FBF9F5] p-1 shadow-lg",
              align === "right" ? "right-0" : "left-0",
              menuClassName
            )}
          >
            {items.map((item) => (
              <button
                key={item.value}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => selectItem(item.value)}
                className={cn(
                  "block w-full px-3 py-2.5 text-left text-sm transition-colors",
                  "hover:bg-[#EEEAE4] focus-visible:bg-[#EEEAE4] focus-visible:outline-none",
                  "disabled:cursor-not-allowed disabled:opacity-40",
                  item.danger
                    ? "text-[#A65E54]"
                    : "text-[#39352F]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

