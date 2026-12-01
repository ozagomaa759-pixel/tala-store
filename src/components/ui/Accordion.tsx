
"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AccordionItem = {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

type AccordionProps = {
  items: AccordionItem[];
  allowMultiple?: boolean;
  defaultOpenIds?: string[];
  className?: string;
  itemClassName?: string;
};

export default function Accordion({
  items,
  allowMultiple = false,
  defaultOpenIds = [],
  className,
  itemClassName,
}: AccordionProps) {
  const generatedId = useId();
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  function toggleItem(id: string) {
    setOpenIds((current) => {
      const isOpen = current.includes(id);

      if (isOpen) {
        return current.filter((itemId) => itemId !== id);
      }

      return allowMultiple ? [...current, id] : [id];
    });
  }

  return (
    <div className={cn("w-full divide-y divide-[#DED7CC]", className)}>
      {items.map((item, index) => {
        const isOpen = openIds.includes(item.id);
        const triggerId = `${generatedId}-${index}-trigger`;
        const panelId = `${generatedId}-${index}-panel`;

        return (
          <section
            key={item.id}
            className={cn("py-1", itemClassName)}
          >
            <h3>
              <button
                id={triggerId}
                type="button"
                disabled={item.disabled}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleItem(item.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-4 py-4 text-left",
                  "text-sm font-medium text-[#292620]",
                  "transition-colors hover:text-[#92785E]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#92785E]",
                  "disabled:cursor-not-allowed disabled:opacity-50"
                )}
              >
                <span>{item.title}</span>

                <span
                  aria-hidden="true"
                  className={cn(
                    "text-xl font-light transition-transform duration-200",
                    isOpen && "rotate-45"
                  )}
                >
                  +
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              hidden={!isOpen}
              className="pb-4 text-sm leading-7 text-[#756D63]"
            >
              {item.content}
            </div>
          </section>
        );
      })}
    </div>
  );
}

