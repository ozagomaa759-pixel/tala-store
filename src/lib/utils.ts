
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { CAIRO_TIME_ZONE, SHIPPING } from "@/lib/constants";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatPrice(
  value: number | string | null | undefined,
  currency: string = SHIPPING.currency
): string {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) {
    return `0 ${currency}`;
  }

  return `${amount.toLocaleString("en-EG", {
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export function formatDate(
  value: string | Date | null | undefined
): string {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: CAIRO_TIME_ZONE,
  }).format(date);
}

export function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function normalizeLocation(value: string): string {
  return value
    .toLowerCase()
    .replace(/[،,.\-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSuezLocation(
  city: string,
  address = ""
): boolean {
  const normalizedCity = normalizeLocation(city);
  const normalizedAddress = normalizeLocation(address);

  const suezNames = [
    "السويس",
    "suez",
    "suez egypt",
    "السويس مصر",
  ];

  if (suezNames.includes(normalizedCity)) {
    return true;
  }

  return (
    /(^|\s)suez($|\s)/i.test(normalizedCity) ||
    /(^|\s)suez($|\s)/i.test(normalizedAddress) ||
    normalizedAddress.includes("السويس")
  );
}

export function calculateShipping(
  subtotal: number,
  city: string,
  address = ""
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) {
    return 0;
  }

  if (subtotal >= SHIPPING.freeDeliveryMinimum) {
    return 0;
  }

  return isSuezLocation(city, address)
    ? SHIPPING.suez
    : SHIPPING.standard;
}

export function calculateDiscount(
  subtotal: number,
  couponCode: string
): number {
  const coupon = couponCode.trim().toUpperCase();

  if (coupon !== "TALA10") return 0;
  if (!Number.isFinite(subtotal) || subtotal <= 0) return 0;

  return Math.round(subtotal * 0.1 * 100) / 100;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidEgyptianPhone(value: string): boolean {
  const phone = value.replace(/[\s()-]/g, "");
  return /^(?:\+20|0020|0)?1[0125]\d{8}$/.test(phone);
}

export function clamp(
  value: number,
  minimum: number,
  maximum: number
): number {
  return Math.min(Math.max(value, minimum), maximum);
}
