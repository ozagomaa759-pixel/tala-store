
export const TALA_BRAND = {
  name: "TALA",
  fullName: "TALA LUXURY FASHION",
  tagline: "We make the look",
  instagram: "https://www.instagram.com/tala__luxury/",
} as const;

export const SHIPPING = {
  standard: 120,
  suez: 40,
  freeDeliveryMinimum: 3000,
  currency: "EGP",
} as const;

export const COUPONS = {
  TALA10: {
    code: "TALA10",
    discountPercent: 10,
    active: true,
  },
} as const;

export const CART_CONFIG = {
  storageKey: "tala-cart",
  maxItemQuantity: 10,
  maxItemsPerOrder: 30,
} as const;

export const ORDER_STATUSES = [
  "new",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
] as const;

export const PAYMENT_STATUSES = [
  "pending",
  "paid",
  "failed",
  "refunded",
] as const;

export const CAIRO_TIME_ZONE = "Africa/Cairo";
export const DEFAULT_PAGE_SIZE = 20;

