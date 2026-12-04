
import { revalidateTag } from "next/cache";

/**
 * TALA SMART CACHE
 * Central cache invalidation system for the storefront.
 *
 * Next.js 15 compatible.
 * This file invalidates tagged cache entries.
 * Actual caching must be configured where data is fetched.
 */

export const TALA_CACHE_TAGS = {
  products: "tala-public-products",
  productDetails: "tala-product-details",
  collections: "tala-public-collections",
  categories: "tala-public-categories",
  hero: "tala-public-hero",
  inventory: "tala-public-inventory",
  homepage: "tala-homepage",
  storefront: "tala-storefront",
} as const;

export type TalaCacheTag =
  (typeof TALA_CACHE_TAGS)[keyof typeof TALA_CACHE_TAGS];

type CacheUpdateOptions = {
  products?: boolean;
  productDetails?: boolean;
  collections?: boolean;
  categories?: boolean;
  hero?: boolean;
  inventory?: boolean;
  homepage?: boolean;
  storefront?: boolean;
};

const ALL_TAGS = Object.values(TALA_CACHE_TAGS);

function invalidateTag(tag: TalaCacheTag) {
  try {
    revalidateTag(tag, "max");
  } catch (error) {
    console.error(`[TALA CACHE] Failed to invalidate ${tag}:`, error);
    throw error;
  }
}

/**
 * Invalidate selected cache groups.
 */
export function refreshTalaCache(
  options: CacheUpdateOptions = {}
) {
  const selected = Object.entries(options)
    .filter(([, enabled]) => enabled === true)
    .map(([key]) => key as keyof typeof TALA_CACHE_TAGS);

  for (const key of selected) {
    invalidateTag(TALA_CACHE_TAGS[key]);
  }
}

/**
 * Product changes: create, edit, publish, archive or delete.
 */
export function refreshTalaProductsCache() {
  refreshTalaCache({
    products: true,
    productDetails: true,
    collections: true,
    homepage: true,
    storefront: true,
  });
}

/**
 * Product variant or stock changes.
 */
export function refreshTalaInventoryCache() {
  refreshTalaCache({
    inventory: true,
    products: true,
    productDetails: true,
    collections: true,
    storefront: true,
  });
}

/**
 * Category changes and collection presentation.
 */
export function refreshTalaCategoriesCache() {
  refreshTalaCache({
    categories: true,
    collections: true,
    homepage: true,
    storefront: true,
  });
}

/**
 * Hero slide changes.
 */
export function refreshTalaHeroCache() {
  refreshTalaCache({
    hero: true,
    homepage: true,
    storefront: true,
  });
}

/**
 * Refresh all public storefront cache groups.
 */
export function refreshAllTalaCache() {
  for (const tag of ALL_TAGS) {
    invalidateTag(tag);
  }
}

/**
 * Use after a product image or collection image is replaced.
 * Image URLs should preferably be versioned or changed on upload.
 */
export function refreshTalaMediaCache() {
  refreshTalaCache({
    products: true,
    productDetails: true,
    collections: true,
    categories: true,
    hero: true,
    homepage: true,
    storefront: true,
  });
}
