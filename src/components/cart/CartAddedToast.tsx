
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

    const timeout = window.setTimeout(() => {
      setNotice(null);
    }, 2600);

    return () => window.clearTimeout(timeout);
  }, [notice]);

  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 top-[5.5rem] z-[120] w-[min(360px,calc(100vw-2rem))] border border-[#D8ED83]/60 bg-[#292923] p-4 text-[#F5F1EB] shadow-2xl"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#D8ED83] text-[#292923]">
          <Check size={18} strokeWidth={2} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D8ED83]">
            Added to your bag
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
          onClick={() => setNotice(null)}
          aria-label="Dismiss notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <X size={15} />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-white/15 pt-3 text-[9px] font-semibold uppercase tracking-[0.15em] text-white/75">
        <ShoppingBag size={13} />
        Your bag has been updated
      </div>
    </div>
  );
}
