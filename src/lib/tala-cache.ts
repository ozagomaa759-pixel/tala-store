
import { revalidateTag } from "next/cache";

/**
 * TALA SMART CACHE
 * Central cache invalidation for the public storefront.
 * Compatible with the project's Next.js 15 setup.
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

function invalidateTag(tag: TalaCacheTag): void {
  revalidateTag(tag);
}

export function refreshTalaCache(
  options: CacheUpdateOptions = {}
): void {
  for (const [key, enabled] of Object.entries(options)) {
    if (!enabled) continue;

    const tag =
      TALA_CACHE_TAGS[key as keyof typeof TALA_CACHE_TAGS];

    if (tag) invalidateTag(tag);
  }
}

export function refreshTalaProductsCache(): void {
  refreshTalaCache({
    products: true,
    productDetails: true,
    collections: true,
    homepage: true,
    storefront: true,
  });
}

export function refreshTalaInventoryCache(): void {
  refreshTalaCache({
    inventory: true,
    products: true,
    productDetails: true,
    collections: true,
    storefront: true,
  });
}

export function refreshTalaCategoriesCache(): void {
  refreshTalaCache({
    categories: true,
    collections: true,
    homepage: true,
    storefront: true,
  });
}

export function refreshTalaHeroCache(): void {
  refreshTalaCache({
    hero: true,
    homepage: true,
    storefront: true,
  });
}

export function refreshTalaMediaCache(): void {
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

export function refreshAllTalaCache(): void {
  for (const tag of ALL_TAGS) {
    invalidateTag(tag);
  }
}
