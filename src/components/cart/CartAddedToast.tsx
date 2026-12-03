
"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag, X } from "lucide-react";

type AddedItemDetail = {
  name?: string;
  quantity?: number;
};

type CartNotice = {
  id: number;
  name: string;
  quantity: number;
};

export default function CartAddedToast() {
  const [notice, setNotice] = useState<CartNotice | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleItemAdded = (event: Event) => {
      const detail = (event as CustomEvent<AddedItemDetail>).detail;

      setNotice({
        id: Date.now(),
        name:
          typeof detail?.name === "string" && detail.name.trim()
            ? detail.name.trim()
            : "Your selected item",
        quantity:
          Number.isInteger(detail?.quantity) &&
          Number(detail.quantity) > 0
            ? Number(detail.quantity)
            : 1,
      });
    };

    window.addEventListener("tala-cart-item-added", handleItemAdded);

    return () => {
      window.removeEventListener("tala-cart-item-added", handleItemAdded);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;

    setVisible(false);

    const enterTimer = window.setTimeout(() => {
      setVisible(true);
    }, 30);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 3000);

    const removeTimer = window.setTimeout(() => {
      setNotice(null);
    }, 3450);

    return () => {
      window.clearTimeout(enterTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
    };
  }, [notice]);

  if (!notice) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[9999] flex justify-center px-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-auto w-full max-w-[390px] border border-[#D8ED83]/50 bg-[#292923] p-4 text-[#F5F1EB] shadow-[0_15px_50px_rgba(0,0,0,0.25)] transition-all duration-500 ease-out ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-8 scale-[0.97] opacity-0"
        }`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D8ED83] text-[#292923]">
            <Check size={19} strokeWidth={2.2} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#D8ED83]">
              Successfully Added
            </p>

            <p className="mt-1 truncate text-sm font-medium">
              {notice.name}
            </p>

            <p className="mt-1 text-[10px] text-white/60">
              Quantity: {notice.quantity}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setVisible(false);
              window.setTimeout(() => setNotice(null), 450);
            }}
            aria-label="Dismiss notification"
            className="flex h-8 w-8 shrink-0 items-center justify-center text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-white/15 pt-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-white/65">
          <ShoppingBag size={13} />
          Your bag has been updated
        </div>
      </div>
    </div>
  );
}
