
"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  loading?: boolean;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="tala-confirm-title"
        aria-describedby={
          description ? "tala-confirm-description" : undefined
        }
        className="w-full max-w-md border border-[#DED7CC] bg-[#FBF9F5] p-6 shadow-2xl"
      >
        <h2
          id="tala-confirm-title"
          className="text-lg font-medium text-[#292620]"
        >
          {title}
        </h2>

        {description && (
          <div
            id="tala-confirm-description"
            className="mt-3 text-sm leading-7 text-[#756D63]"
          >
            {description}
          </div>
        )}

        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-11 border border-[#DED7CC] px-5 text-xs font-medium uppercase tracking-wider text-[#39352F] transition-colors hover:bg-[#EEEAE4] disabled:opacity-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={cn(
              "min-h-11 px-5 text-xs font-medium uppercase tracking-wider text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              danger
                ? "bg-[#A65E54] hover:bg-[#8F4C43]"
                : "bg-[#292620] hover:bg-[#494238]"
            )}
          >
            {loading ? "Please wait..." : confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

