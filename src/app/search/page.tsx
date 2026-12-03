
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Search,
  X,
  Sparkles,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";

import type { Product } from "@/data/products";
import ProductCard from "@/components/products/ProductCard";
import { getTalaProducts } from "@/lib/tala-products";
import { addToCart } from "@/lib/cart";

const FAVORITES_STORAGE_KEY = "tala-favorites";

type SortOption =
  | "featured"
  | "newest"
  | "price-low"
  | "price-high"
  | "name";

const SORT_OPTIONS: {
  value: SortOption;
  label: string;
}[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "New arrivals" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];

const POPULAR_SEARCHES = [
  "Sets",
  "Jackets",
  "New arrivals",
  "Best sellers",
];

function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function readFavorites(): string[] {
  if (typeof window === "undefined") return [];

  try {
    const stored = window.localStorage.getItem(
      FAVORITES_STORAGE_KEY
    );

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return [
      ...new Set(
        parsed.filter(
          (item): item is string =>
            typeof item === "string"
        )
      ),
    ];
  } catch {
    return [];
  }
}

function formatCount(count: number): string {
  return new Intl.NumberFormat("en").format(count);
}

export default function SearchPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] =
    useState<SortOption>("featured");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Read the initial search query from the URL.
  useEffect(() => {
    const params = new URLSearchParams(
      window.location.search
    );

    setQuery(params.get("q") ?? "");
  }, []);

  // Load real published products.
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setIsLoading(true);
        setHasError(false);

        const result = await getTalaProducts();

        if (!active) return;

        setProducts(result);
      } catch (error) {
        console.error("TALA search loading error:", error);

        if (active) {
          setProducts([]);
          setHasError(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [reloadKey]);

  // Keep wishlist synchronized with the store.
  useEffect(() => {
    setFavorites(readFavorites());

    const syncFavorites = () => {
      setFavorites(readFavorites());
    };

    window.addEventListener("storage", syncFavorites);

    return () => {
      window.removeEventListener(
        "storage",
        syncFavorites
      );
    };
  }, []);

  const normalizedQuery = useMemo(
    () => normalizeSearch(query),
    [query]
  );

  // Search across product names, descriptions,
  // categories, colors, sizes and tags.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (normalizedQuery) {
      const words = normalizedQuery
        .split(" ")
        .filter(Boolean);

      result = result.filter((product) => {
        const searchableText = normalizeSearch(
          [
            product.name,
            product.subtitle,
            product.description,
            product.category,
            ...product.tags,
            ...product.colors.map((color) => color.name),
            ...product.sizes,
          ].join(" ")
        );

        return words.every((word) =>
          searchableText.includes(word)
        );
      });
    }

    switch (sortBy) {
      case "newest":
        result.sort(
          (a, b) =>
            Number(b.isNew) - Number(a.isNew) ||
            Number(b.isFeatured) - Number(a.isFeatured)
        );
        break;

      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;

      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;

      case "name":
        result.sort((a, b) =>
          a.name.localeCompare(b.name)
        );
        break;

      default:
        result.sort(
          (a, b) =>
            Number(b.isFeatured) - Number(a.isFeatured) ||
            Number(b.isNew) - Number(a.isNew) ||
            Number(b.isBestSeller) - Number(a.isBestSeller)
        );
    }

    return result;
  }, [products, normalizedQuery, sortBy]);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((current) => {
      const updated = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId];

      try {
        window.localStorage.setItem(
          FAVORITES_STORAGE_KEY,
          JSON.stringify(updated)
        );
      } catch (error) {
        console.error(
          "TALA: Could not update wishlist.",
          error
        );
      }

      return updated;
    });
  }, []);

  // Add the first genuinely available variant.
  const handleAddToCart = useCallback(
    (product: Product) => {
      const variant = product.variants?.find(
        (item) =>
          item.is_active &&
          item.stock_quantity > 0
      );

      if (!variant) return;

      addToCart({
        productId: product.id,
        name: product.name,
        price: variant.price_override ?? product.price,
        image: product.image,
        size: variant.size || "One Size",
        color: variant.color || "Default",
        quantity: 1,
      });
    },
    []
  );

  function handleSearchSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const value = query.trim();

    router.replace(
      value
        ? `/search?q=${encodeURIComponent(value)}`
        : "/search",
      { scroll: false }
    );
  }

  function chooseSearch(value: string) {
    setQuery(value);

    router.replace(
      `/search?q=${encodeURIComponent(value)}`,
      { scroll: false }
    );
  }

  function clearSearch() {
    setQuery("");
    router.replace("/search", { scroll: false });
  }

  return (
    <main className="min-h-screen bg-[#F5F1EB] text-[#302A25]">
      {/* Header */}
      <header className="border-b border-[#DED7CC]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-5 sm:px-10 lg:px-16">
          <Link
            href="/"
            className="font-serif text-3xl font-light tracking-[0.28em]"
          >
            TALA
          </Link>

          <Link
            href="/collections/all-pieces"
            className="group inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#766A5E] transition hover:text-[#A28A72]"
          >
            All pieces
            <ArrowRight
              size={14}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </header>

      {/* Search introduction */}
      <section className="relative overflow-hidden bg-[#292620] text-[#F5F1EB]">
        <div className="pointer-events-none absolute -right-32 -top-48 h-[500px] w-[500px] rounded-full border border-white/[0.08] sm:h-[700px] sm:w-[700px]" />

        <div className="relative mx-auto max-w-[1500px] px-5 py-20 sm:px-10 sm:py-28 lg:px-20">
          <div className="mb-7 flex items-center gap-3">
            <Sparkles
              size={15}
              className="text-[#D8ED83]"
            />

            <p className="text-[9px] font-semibold uppercase tracking-[0.35em] text-[#D8ED83]">
              FIND YOUR TALA
            </p>
          </div>

          <h1 className="max-w-4xl font-serif text-[clamp(3.5rem,9vw,7.5rem)] font-light leading-[0.9] tracking-[-0.055em]">
            Search
            <br />
            <span className="italic text-[#D8ED83]">
              your style.
            </span>
          </h1>

          <p className="mt-8 max-w-lg text-sm leading-8 text-white/55 sm:text-base">
            Explore the TALA collection and find
            the pieces that speak to you.
          </p>

          {/* Search input */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-12 flex max-w-3xl items-center gap-4 border-b border-white/35 pb-4 transition-colors focus-within:border-[#D8ED83]"
          >
            <Search
              size={22}
              strokeWidth={1.4}
              className="shrink-0 text-[#D8ED83]"
            />

            <input
              type="search"
              value={query}
              onChange={(event) =>
                setQuery(event.target.value)
              }
              placeholder="Search products, colors, categories..."
              aria-label="Search TALA products"
              className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/35 sm:text-lg"
            />

            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="flex h-9 w-9 shrink-0 items-center justify-center text-white/55 transition hover:text-white"
              >
                <X size={18} />
              </button>
            )}

            <button
              type="submit"
              className="shrink-0 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#D8ED83] transition hover:text-white"
            >
              Search
            </button>
          </form>

          {/* Popular searches */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="text-[9px] uppercase tracking-[0.2em] text-white/35">
              Explore
            </span>

            {POPULAR_SEARCHES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => chooseSearch(item)}
                className="border border-white/15 px-3 py-2 text-[9px] uppercase tracking-[0.12em] text-white/65 transition hover:border-[#D8ED83] hover:text-[#D8ED83]"
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Search results */}
      <section className="mx-auto max-w-[1500px] px-5 py-14 sm:px-10 sm:py-20 lg:px-16">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5 border-b border-[#DED7CC] pb-6">
          <div>
            <p className="mb-3 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#9A8065]">
              THE TALA COLLECTION
            </p>

            <h2 className="font-serif text-3xl font-light sm:text-4xl">
              {normalizedQuery
                ? "Search results"
                : "Explore all pieces"}
            </h2>

            {!isLoading && !hasError && (
              <p className="mt-3 text-xs text-[#918477]">
                {formatCount(filteredProducts.length)}{" "}
                {filteredProducts.length === 1
                  ? "piece"
                  : "pieces"}{" "}
                found
                {normalizedQuery
                  ? ` for "${query.trim()}"`
                  : ""}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3">
            <SlidersHorizontal
              size={15}
              className="text-[#9A8065]"
            />

            <label className="flex items-center gap-3">
              <span className="text-[9px] font-semibold uppercase tracking-[0.15em] text-[#8B7D70]">
                Sort
              </span>

              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(
                    event.target.value as SortOption
                  )
                }
                aria-label="Sort search results"
                className="max-w-[175px] border-b border-[#CFC3B6] bg-transparent py-2 text-xs text-[#40372F] outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Loading state */}
        {isLoading && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-7 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse"
              >
                <div className="aspect-[4/5] bg-[#E8E1D8]" />
                <div className="mt-4 h-3 w-1/3 bg-[#E8E1D8]" />
                <div className="mt-3 h-4 w-3/4 bg-[#E8E1D8]" />
                <div className="mt-3 h-3 w-1/2 bg-[#E8E1D8]" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {!isLoading && hasError && (
          <div className="border border-[#DED7CC] bg-white/40 px-6 py-20 text-center">
            <h3 className="font-serif text-2xl font-light">
              We couldn&apos;t load the collection.
            </h3>

            <p className="mt-4 text-sm text-[#8B7D70]">
              Please check your connection and try again.
            </p>

            <button
              type="button"
              onClick={() =>
                setReloadKey((value) => value + 1)
              }
              className="mt-8 inline-flex items-center gap-3 bg-[#292620] px-7 py-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#51483E]"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {!isLoading &&
          !hasError &&
          filteredProducts.length > 0 && (
            <div className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-7 md:grid-cols-3 lg:grid-cols-4">
              {filteredProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={index}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={toggleFavorite}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}

        {/* Empty state */}
        {!isLoading &&
          !hasError &&
          filteredProducts.length === 0 && (
            <div className="mx-auto max-w-xl py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#DED7CC] text-[#9A8065]">
                <Search size={25} strokeWidth={1.2} />
              </div>

              <p className="mt-7 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#A28A72]">
                NOTHING FOUND
              </p>

              <h3 className="mt-4 font-serif text-3xl font-light">
                No pieces found.
              </h3>

              <p className="mt-4 text-sm leading-7 text-[#8B7D70]">
                Try another name, color or category.
                Your next favorite piece might be one
                search away.
              </p>

              <button
                type="button"
                onClick={clearSearch}
                className="mt-8 inline-flex items-center gap-3 bg-[#292620] px-7 py-4 text-[9px] font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#51483E]"
              >
                Clear search
                <ArrowRight size={14} />
              </button>
            </div>
          )}
      </section>

      {/* Closing strip */}
      <section className="border-t border-[#DED7CC]">
        <div className="mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-5 px-5 py-10 sm:flex-row sm:items-center sm:px-10 lg:px-16">
          <p className="font-serif text-xl font-light text-[#6E6256]">
            TALA — We make the look.
          </p>

          <Link
            href="/collections/all-pieces"
            className="inline-flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#51483E] transition hover:text-[#9A8065]"
          >
            Discover the collection
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </main>
  );
}
