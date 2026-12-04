
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";

import HeroSlider, {
  type HeroSlide,
} from "@/components/home/HeroSlider";
import CategoryImage from "@/components/home/CategoryImage";
import { useCartCount } from "@/lib/tala-cart";
import { getTalaProducts } from "@/lib/tala-products";
import type { Product } from "@/data/products";

/* =========================================================
   TALA HOMEPAGE
   Luxury × Gen Z
   All Collection Lime Identity
   ========================================================= */

type Category = {
  id: string;
  name: string;
  slug: string;
  image_url: string | null;
  mobile_image_url: string | null;
  subtitle: string;
  headline: string;
  sort_order: number;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/* =========================================================
   TALA COLOR SYSTEM
   ========================================================= */

const TALA_THEME = {
  page: "#B8AA98",
  surface: "#A99A88",
  stone: "#958675",
  ink: "#292923",
  muted: "#625B50",
  lime: "#D8ED83",
  line: "rgba(216,237,131,0.35)",
};

const collections = [
  {
    name: "SETS",
    subtitle: "THE ART OF PUTTING IT TOGETHER",
    href: "/collections/sets",
    number: "01",
    background: "from-[#A99B8B] to-[#51483F]",
  },
  {
    name: "JACKETS",
    subtitle: "A LAYER ABOVE THE ORDINARY",
    href: "/collections/jackets",
    number: "02",
    background: "from-[#77766B] to-[#30332F]",
  },
];

/* =========================================================
   DATA NORMALIZATION
   ========================================================= */

function normalizeCategories(value: unknown): Category[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (item): item is Category =>
        Boolean(
          item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.name === "string"
        )
    )
    .sort(
      (first, second) =>
        (first.sort_order || 0) -
        (second.sort_order || 0)
    );
}

function normalizeHeroSlides(value: unknown): HeroSlide[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter(
      (slide): slide is HeroSlide =>
        Boolean(
          slide &&
          typeof slide === "object" &&
          typeof slide.id === "string" &&
          typeof slide.image_url === "string" &&
          slide.image_url.trim().length > 0
        )
    )
    .sort(
      (first, second) =>
        (first.sort_order || 0) -
        (second.sort_order || 0)
    );
}

/* =========================================================
   IMAGE HELPERS
   ========================================================= */

const COLLECTION_IMAGE_SIZES =
  "(min-width: 768px) 50vw, 50vw";

const PRODUCT_IMAGE_SIZES =
  "(min-width: 768px) 25vw, 50vw";

/* =========================================================
   HERO REQUEST CONFIGURATION
   ========================================================= */

const HERO_MAX_ATTEMPTS = 3;
const HERO_REQUEST_TIMEOUT = 10000;

const HERO_RETRY_DELAYS = [700, 1500];

/* =========================================================
   HOMEPAGE
   ========================================================= */

export default function HomePage() {
  const cartCount = useCartCount();
  const reducedMotion = useReducedMotion();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  /* =======================================================
     INDEPENDENT DATA LOADING
     ======================================================= */

  useEffect(() => {
    let mounted = true;

    const loadProducts = async () => {
      try {
        const productData = await getTalaProducts();

        if (!mounted) return;

        setProducts(
          Array.isArray(productData) ? productData : []
        );
      } catch (error) {
        console.error(
          "TALA products loading error:",
          error
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const loadCategories = async () => {
      try {
        const response = await fetch("/api/categories", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Categories request failed: ${response.status}`
          );
        }

        const result = await response.json();

        if (!mounted) return;

        if (
          result?.success &&
          Array.isArray(result.categories)
        ) {
          setCategories(
            normalizeCategories(result.categories)
          );
        }
      } catch (error) {
        console.error(
          "TALA categories loading error:",
          error
        );
      }
    };

    const loadHeroSlides = async () => {
      let lastError: unknown = null;

      for (
        let attempt = 1;
        attempt <= HERO_MAX_ATTEMPTS;
        attempt += 1
      ) {
        if (!mounted) return;

        const controller = new AbortController();

        const timeoutId = window.setTimeout(
          () => controller.abort(),
          HERO_REQUEST_TIMEOUT
        );

        try {
          const response = await fetch("/api/hero", {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(
              `Hero request failed with status ${response.status}`
            );
          }

          const result: unknown = await response.json();

          if (
            !result ||
            typeof result !== "object" ||
            !("success" in result) ||
            !("slides" in result) ||
            !result.success ||
            !Array.isArray(result.slides)
          ) {
            throw new Error(
              "Hero API returned an invalid response"
            );
          }

          const normalizedSlides =
            normalizeHeroSlides(result.slides);

          if (!mounted) return;

          if (normalizedSlides.length > 0) {
            setHeroSlides(normalizedSlides);
            return;
          }

          if (attempt === HERO_MAX_ATTEMPTS) {
            setHeroSlides([]);
            return;
          }

          lastError = new Error(
            "Hero API returned no active slides"
          );
        } catch (error) {
          if (!mounted) return;
          lastError = error;
        } finally {
          window.clearTimeout(timeoutId);
        }

        if (attempt < HERO_MAX_ATTEMPTS) {
          await new Promise<void>((resolve) => {
            window.setTimeout(
              resolve,
              HERO_RETRY_DELAYS[attempt - 1] ?? 1500
            );
          });
        }
      }

      if (mounted) {
        setHeroSlides([]);

        console.error(
          "TALA hero loading failed after all retry attempts:",
          lastError
        );
      }
    };

    void loadProducts();
    void loadCategories();
    void loadHeroSlides();

    return () => {
      mounted = false;
    };
  }, []);

  /* =======================================================
     FEATURED PRODUCTS
     ======================================================= */

  const featuredProducts = [...products]
    .sort(
      (first, second) =>
        Number(second.isFeatured) -
        Number(first.isFeatured)
    )
    .slice(0, 4);

  /* =======================================================
     CATEGORY LOOKUP
     ======================================================= */

  const categoryMap = new Map(
    categories.map((category) => [
      category.slug?.toLowerCase() ||
        category.name.toLowerCase(),
      category,
    ])
  );

  /* =======================================================
     NAVIGATION
     ======================================================= */

  const menuItems = [
    { label: "Home", href: "/" },
    { label: "Sets", href: "/collections/sets" },
    { label: "Jackets", href: "/collections/jackets" },
    {
      label: "All Collection",
      href: "/collections/all-pieces",
    },
    { label: "Our Story", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  /* =======================================================
     RENDER
     ======================================================= */

  return (
    <main
      className="overflow-hidden text-[#D8ED83]"
      style={{ backgroundColor: TALA_THEME.page }}
    >
      {/* HERO */}

      <HeroSlider
        slides={heroSlides}
        cartCount={cartCount}
        onOpenMenu={() => setMenuOpen(true)}
      />

      {/* INTRO */}

      <section
        id="intro"
        className="scroll-mt-10 px-6 py-24 text-[#D8ED83] sm:px-10 sm:py-32 md:px-16"
        style={{ backgroundColor: TALA_THEME.page }}
      >
        <div className="mx-auto grid max-w-[1450px] gap-10 md:grid-cols-2 md:items-end">
          <div>
            <p className="mb-6 text-[9px] font-semibold tracking-[0.3em] text-[#D8ED83]">
              THE TALA POINT OF VIEW
            </p>

            <h2 className="max-w-[750px] font-serif text-5xl leading-[0.95] tracking-[-0.045em] text-[#D8ED83] sm:text-7xl md:text-[6.2rem]">
              Style has
              <span className="block italic text-[#D8ED83]">
                no rules.
              </span>
            </h2>
          </div>

          <div className="flex flex-col items-start gap-7 md:items-end md:text-right">
            <p className="max-w-[390px] text-sm leading-8 text-[#D8ED83]/85">
              A fresh take on everyday dressing.
              Unexpected details, expressive pieces,
              and a little something that makes it yours.
            </p>

            <Link
              href="/collections/all-pieces"
              className="group inline-flex items-center gap-5 border-b border-[#D8ED83] pb-3 text-[9px] font-semibold tracking-[0.2em] text-[#D8ED83] transition-colors hover:opacity-70"
            >
              GET INTO TALA
              <ArrowUpRight
                size={16}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* COLLECTIONS */}

      <section
        className="px-4 pb-24 text-[#D8ED83] sm:px-8 md:px-14 md:pb-32"
        style={{ backgroundColor: TALA_THEME.page }}
      >
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-9 flex items-end justify-between px-2 sm:mb-12">
            <div>
              <p className="mb-3 text-[9px] font-semibold tracking-[0.3em] text-[#D8ED83]">
                FIND YOUR OWN WAY
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.03em] text-[#D8ED83] sm:text-6xl">
                The Luxury.
              </h2>
            </div>

            <Link
              href="/collections/all-pieces"
              className="hidden items-center gap-2 text-[9px] font-semibold tracking-[0.15em] text-[#D8ED83] transition-opacity hover:opacity-70 sm:flex"
            >
              VIEW EVERYTHING
              <ArrowUpRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {collections.map((collection) => {
              const category = categoryMap.get(
                collection.name.toLowerCase()
              );

              const image = category?.image_url;
              const mobileImage = category?.mobile_image_url;

              return (
                <Link
                  href={collection.href}
                  key={collection.name}
                  className="group relative block aspect-[3/4] overflow-hidden bg-[#A99A88] sm:aspect-[4/5]"
                >
                  {image || mobileImage ? (
                    <CategoryImage
                      desktopSrc={image}
                      mobileSrc={mobileImage}
                      alt={category?.name || collection.name}
                      sizes={COLLECTION_IMAGE_SIZES}
                    />
                  ) : (
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${collection.background}`}
                    />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

                  {/* White overlay text is preserved for image contrast */}

                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-8 md:p-10">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[8px] tracking-[0.25em] text-white/75">
                        TALA EDIT {collection.number}
                      </span>

                      <ArrowUpRight
                        size={18}
                        className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                      />
                    </div>

                    <h3 className="font-serif text-3xl tracking-[-0.03em] sm:text-5xl md:text-7xl">
                      {category?.headline || collection.name}
                    </h3>

                    <p className="mt-3 text-[7px] tracking-[0.18em] text-white/75 sm:text-[9px]">
                      {category?.subtitle || collection.subtitle}
                    </p>

                    <span className="mt-6 inline-flex border-b border-white/70 pb-2 text-[8px] font-semibold tracking-[0.2em] sm:text-[9px]">
                      EXPLORE COLLECTION
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ALL COLLECTION LIME BAR */}

          <Link
            href="/collections/all-pieces"
            aria-label="Explore all TALA collections"
            className="mt-4 flex min-h-[72px] w-full items-center justify-between bg-[#D8ED83] px-6 py-5 text-[#292923] transition-colors duration-300 hover:bg-[#C9E16D] sm:px-8"
            style={{
              backgroundColor: "#D8ED83",
              color: "#292923",
              opacity: 1,
            }}
          >
            <span
              className="relative z-10 block text-[11px] font-bold uppercase tracking-[0.22em] text-[#292923]"
              style={{
                color: "#292923",
                opacity: 1,
                visibility: "visible",
              }}
            >
              ALL COLLECTION
            </span>

            <ArrowUpRight
              size={20}
              strokeWidth={1.8}
              className="shrink-0 text-[#292923]"
              style={{ color: "#292923", opacity: 1 }}
            />
          </Link>
        </div>
      </section>

      {/* FEATURED PRODUCTS */}

      <section className="bg-[#A99A88] px-5 py-20 text-[#D8ED83] sm:px-10 sm:py-28 md:px-16">
        <div className="mx-auto max-w-[1450px]">
          <div className="mb-10 flex items-end justify-between gap-4 sm:mb-14">
            <div>
              <p className="mb-3 text-[9px] font-semibold tracking-[0.3em] text-[#D8ED83]">
                THE LATEST OBSESSION
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.04em] text-[#D8ED83] sm:text-6xl">
                New & Noted.
              </h2>
            </div>

            <Link
              href="/collections/all-pieces"
              className="group mb-1 inline-flex items-center gap-2 text-[8px] font-semibold tracking-[0.16em] text-[#D8ED83] sm:text-[9px]"
            >
              SHOP ALL
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item}>
                  <div className="aspect-[3/4] animate-pulse bg-[#958675]" />
                  <div className="mt-4 h-3 w-2/3 animate-pulse bg-[#958675]" />
                  <div className="mt-3 h-3 w-1/3 animate-pulse bg-[#958675]" />
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-6">
              {featuredProducts.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={
                    reducedMotion
                      ? false
                      : { opacity: 0, y: 20 }
                  }
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  viewport={{
                    once: true,
                    amount: 0.15,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.55,
                    delay: reducedMotion ? 0 : index * 0.07,
                    ease: EASE,
                  }}
                >
                  <Link
                    href={`/products/${encodeURIComponent(
                      String(product.slug || product.id)
                    )}`}
                    className="group block"
                  >
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#958675]">
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes={PRODUCT_IMAGE_SIZES}
                        loading="lazy"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                      />

                      {product.isNew && (
                        <span className="absolute left-3 top-3 bg-[#D8ED83] px-3 py-2 text-[8px] font-bold tracking-[0.13em] text-[#292923]">
                          NEW
                        </span>
                      )}

                      {!product.isAvailable && (
                        <span className="absolute bottom-3 left-3 bg-[#292923] px-3 py-2 text-[8px] tracking-[0.13em] text-white">
                          SOLD OUT
                        </span>
                      )}

                      <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#B8AA98] text-[#292923] opacity-0 transition-all duration-300 group-hover:opacity-100">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>

                    <div className="flex items-start justify-between gap-2 pt-4">
                      <div>
                        <h3 className="text-[11px] font-semibold tracking-wide text-[#D8ED83] sm:text-sm">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-[10px] text-[#D8ED83]/80">
                          {product.subtitle}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-[10px] text-[#D8ED83] sm:text-xs">
                        {product.price.toLocaleString("en-EG")} EGP
                      </p>
                    </div>

                    {product.colors?.length > 0 && (
                      <div className="mt-3 flex gap-1.5">
                        {product.colors
                          .slice(0, 5)
                          .map((color, colorIndex) => (
                            <span
                              key={`${product.id}-${color.name}-${colorIndex}`}
                              title={color.name}
                              className="h-3 w-3 rounded-full border border-black/10"
                              style={{
                                backgroundColor: color.value,
                              }}
                            />
                          ))}
                      </div>
                    )}
                  </Link>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center">
              <p className="font-serif text-3xl text-[#D8ED83]">
                Something new is coming.
              </p>

              <p className="mt-3 text-xs text-[#D8ED83]/80">
                Our next collection is on its way.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* BRAND STATEMENT */}

      <section className="relative overflow-hidden bg-[#292923] px-6 py-24 text-[#D8ED83] sm:px-12 sm:py-36">
        <div className="pointer-events-none absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full border border-[#D8ED83]/20 sm:h-[600px] sm:w-[600px]" />

        <div className="pointer-events-none absolute -right-8 -top-20 h-[300px] w-[300px] rounded-full border border-[#D8ED83]/20 sm:h-[460px] sm:w-[460px]" />

        <div className="relative mx-auto max-w-[1200px]">
          <p className="mb-8 text-[9px] font-semibold tracking-[0.35em] text-[#D8ED83]">
            MORE THAN WHAT YOU WEAR
          </p>

          <h2 className="max-w-[1050px] font-serif text-5xl leading-[0.98] tracking-[-0.045em] text-[#D8ED83] sm:text-7xl md:text-[7rem]">
            Not made to fit in.
            <span className="block italic text-[#D8ED83]">
              Made to feel like you.
            </span>
          </h2>

          <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[360px] text-xs leading-7 text-[#D8ED83]/75">
              A little unexpected. Always considered.
              Never just another outfit.
            </p>

            <Link
              href="/about"
              className="group inline-flex w-fit items-center gap-5 border-b border-[#D8ED83]/70 pb-3 text-[9px] font-semibold tracking-[0.2em] text-[#D8ED83] transition hover:border-[#D8ED83] hover:opacity-70"
            >
              GET TO KNOW TALA
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}

      <footer className="bg-[#B8AA98] px-6 pb-8 pt-16 text-[#D8ED83] sm:px-10 md:px-16">
        <div className="mx-auto max-w-[1450px]">
          <div className="grid gap-12 border-b border-[#D8ED83]/35 pb-14 sm:grid-cols-2 md:grid-cols-4">
            <div className="sm:col-span-2">
              <Link
                href="/"
                className="font-serif text-5xl tracking-[0.12em] text-[#D8ED83]"
              >
                TALA
              </Link>

              <p className="mt-5 max-w-[300px] text-[10px] leading-6 tracking-wide text-[#D8ED83]/80">
                Contemporary fashion. Distinctive energy.
                A signature of your own.
              </p>
            </div>

            <div>
              <p className="mb-5 text-[9px] font-bold tracking-[0.2em] text-[#D8ED83]">
                EXPLORE
              </p>

              <div className="flex flex-col gap-3 text-[10px] text-[#D8ED83]/85">
                <Link href="/collections/sets">Sets</Link>
                <Link href="/collections/jackets">Jackets</Link>
                <Link href="/collections/all-pieces">
                  All Collection
                </Link>
              </div>
            </div>

            <div>
              <p className="mb-5 text-[9px] font-bold tracking-[0.2em] text-[#D8ED83]">
                TALA
              </p>

              <div className="flex flex-col gap-3 text-[10px] text-[#D8ED83]/85">
                <Link href="/about">Our Story</Link>
                <Link href="/contact">Contact</Link>
                <Link href="/policies">Policies</Link>
                <Link href="/faq">FAQ</Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-3 pt-6 text-[8px] tracking-[0.15em] text-[#D8ED83]/80 sm:flex-row">
            <p>
              © {new Date().getFullYear()} TALA. ALL RIGHTS RESERVED.
            </p>
            <p>MADE TO BE YOURS.</p>
          </div>
        </div>
      </footer>

      {/* SIDE MENU */}

      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/55"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                duration: reducedMotion ? 0 : 0.45,
                ease: EASE,
              }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(88%,460px)] flex-col bg-[#B8AA98] px-7 pb-8 pt-7 text-[#D8ED83] shadow-2xl sm:px-10"
            >
              <div className="flex items-center justify-between border-b border-[#D8ED83]/35 pb-7">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="font-serif text-3xl tracking-[0.2em] text-[#D8ED83]"
                >
                  TALA
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center border border-[#D8ED83]/40 text-[#D8ED83] transition-colors hover:bg-[#D8ED83] hover:text-[#292923]"
                >
                  <X size={19} />
                </button>
              </div>

              <nav className="mt-10 flex flex-1 flex-col">
                {menuItems.map((item, index) => (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-[#D8ED83]/30 py-5 font-serif text-2xl text-[#D8ED83] transition-colors hover:opacity-70 sm:text-3xl"
                  >
                    <span>{item.label}</span>

                    <span className="text-[9px] font-sans tracking-widest text-[#D8ED83]/75">
                      0{index + 1}
                    </span>
                  </Link>
                ))}
              </nav>

              <div className="flex items-center justify-between pt-8 text-[9px] tracking-[0.2em] text-[#D8ED83]/80">
                <span>TALA LUXURY FASHION</span>
                <span>EST. TALA</span>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
