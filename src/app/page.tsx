
"use client";

import { useEffect, useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";

import Link from "next/link";

import {
  ArrowUpRight,
  X,
} from "lucide-react";

import HeroSlider, {
  type HeroSlide,
} from "@/components/home/HeroSlider";

import { useCartCount } from "@/lib/tala-cart";

import { getTalaProducts } from "@/lib/tala-products";

import type { Product } from "@/data/products";

/* =========================================================
   TALA HOMEPAGE
   Modern Luxury × Gen Z
   ========================================================= */

/* ---------------------------------------------------------
   TYPES
   --------------------------------------------------------- */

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

/* ---------------------------------------------------------
   CONSTANTS
   --------------------------------------------------------- */

const EASE = [0.22, 1, 0.36, 1] as const;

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

/* ---------------------------------------------------------
   CATEGORY VALIDATION
   --------------------------------------------------------- */

function normalizeCategories(
  value: unknown
): Category[] {
  if (!Array.isArray(value)) {
    return [];
  }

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

/* ---------------------------------------------------------
   HERO VALIDATION
   --------------------------------------------------------- */

function normalizeHeroSlides(
  value: unknown
): HeroSlide[] {
  if (!Array.isArray(value)) {
    return [];
  }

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
   HOMEPAGE
   ========================================================= */

export default function HomePage() {
  /* -------------------------------------------------------
     GLOBAL STATE
     ------------------------------------------------------- */

  const cartCount = useCartCount();

  const reducedMotion = useReducedMotion();

  const [products, setProducts] = useState<Product[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);

  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);

  const [loading, setLoading] = useState(true);

  const [menuOpen, setMenuOpen] = useState(false);

  /* -------------------------------------------------------
     INDEPENDENT DATA LOADING
     
     Important:
     Hero, categories and products are loaded separately.
     A slow product request cannot block the hero.
     ------------------------------------------------------- */

  useEffect(() => {
    let mounted = true;

    /* -----------------------------------------------------
       PRODUCTS
       ----------------------------------------------------- */

    const loadProducts = async () => {
      try {
        const productData = await getTalaProducts();

        if (!mounted) return;

        setProducts(
          Array.isArray(productData)
            ? productData
            : []
        );
      } catch (error) {
        console.error(
          "TALA products loading error:",
          error
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    /* -----------------------------------------------------
       CATEGORIES
       ----------------------------------------------------- */

    const loadCategories = async () => {
      try {
        const response = await fetch(
          "/api/categories",
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Categories request failed"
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

    /* -----------------------------------------------------
       HERO SLIDES
       ----------------------------------------------------- */

    const loadHeroSlides = async () => {
      try {
        const response = await fetch(
          "/api/hero",
          {
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            "Hero request failed"
          );
        }

        const result = await response.json();

        if (!mounted) return;

        if (
          result?.success &&
          Array.isArray(result.slides)
        ) {
          setHeroSlides(
            normalizeHeroSlides(result.slides)
          );
        }
      } catch (error) {
        console.error(
          "TALA hero loading error:",
          error
        );
      }
    };

    /* -----------------------------------------------------
       START ALL REQUESTS WITHOUT BLOCKING EACH OTHER
       ----------------------------------------------------- */

    void loadProducts();

    void loadCategories();

    void loadHeroSlides();

    /* -----------------------------------------------------
       CLEANUP
       ----------------------------------------------------- */

    return () => {
      mounted = false;
    };
  }, []);

  /* -------------------------------------------------------
     FEATURED PRODUCTS
     ------------------------------------------------------- */

  const featuredProducts = [...products]
    .sort(
      (first, second) =>
        Number(second.isFeatured) -
        Number(first.isFeatured)
    )
    .slice(0, 4);

  /* -------------------------------------------------------
     CATEGORY LOOKUP
     ------------------------------------------------------- */

  const categoryMap = new Map(
    categories.map((category) => [
      category.slug?.toLowerCase() ||
        category.name.toLowerCase(),
      category,
    ])
  );

  /* -------------------------------------------------------
     NAVIGATION ITEMS
     ------------------------------------------------------- */

  const menuItems = [
    {
      label: "Home",
      href: "/",
    },
    {
      label: "Sets",
      href: "/collections/sets",
    },
    {
      label: "Jackets",
      href: "/collections/jackets",
    },
    {
      label: "All Collection",
      href: "/collections/all-pieces",
    },
    {
      label: "Our Story",
      href: "/about",
    },
    {
      label: "Contact",
      href: "/contact",
    },
  ];

  /* -------------------------------------------------------
     HERO FALLBACK
     ------------------------------------------------------- */

  const fallbackHeroImage =
    products.find(
      (product) =>
        typeof product.image === "string" &&
        product.image.trim().length > 0
    )?.image || undefined;

  /* =======================================================
     PAGE RENDER
     ======================================================= */

  return (
    <main className="overflow-hidden bg-[#F5F1EB] text-[#24221F]">

      {/* ===================================================
          HERO SLIDER
          =================================================== */}

      <HeroSlider
        slides={heroSlides}
        cartCount={cartCount}
        onOpenMenu={() => setMenuOpen(true)}
        fallbackImage={fallbackHeroImage}
      />

      {/* ===================================================
          INTRO
          =================================================== */}

      <section
        id="intro"
        className="scroll-mt-10 px-6 py-24 sm:px-10 sm:py-32 md:px-16"
      >
        <div className="mx-auto grid max-w-[1450px] gap-10 md:grid-cols-2 md:items-end">

          {/* INTRO TITLE */}

          <div>
            <p className="mb-6 text-[9px] font-semibold tracking-[0.3em] text-[#827D75]">
              THE TALA POINT OF VIEW
            </p>

            <h2 className="max-w-[750px] font-serif text-5xl leading-[0.95] tracking-[-0.045em] sm:text-7xl md:text-[6.2rem]">
              Style has

              <span className="block italic text-[#9B8C7C]">
                no rules.
              </span>
            </h2>
          </div>

          {/* INTRO DESCRIPTION */}

          <div className="flex flex-col items-start gap-7 md:items-end md:text-right">
            <p className="max-w-[390px] text-sm leading-8 text-[#77716A]">
              A fresh take on everyday dressing.
              Unexpected details, expressive pieces,
              and a little something that makes it yours.
            </p>

            <Link
              href="/collections/all-pieces"
              className="group inline-flex items-center gap-5 border-b border-[#24221F] pb-3 text-[9px] font-semibold tracking-[0.2em]"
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

      {/* ===================================================
          COLLECTIONS
          =================================================== */}

      <section className="px-4 pb-24 sm:px-8 md:px-14 md:pb-32">
        <div className="mx-auto max-w-[1500px]">

          {/* COLLECTION HEADER */}

          <div className="mb-9 flex items-end justify-between px-2 sm:mb-12">
            <div>
              <p className="mb-3 text-[9px] font-semibold tracking-[0.3em] text-[#827D75]">
                FIND YOUR OWN WAY
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.03em] sm:text-6xl">
                The edits.
              </h2>
            </div>

            <Link
              href="/collections/all-pieces"
              className="hidden items-center gap-2 text-[9px] font-semibold tracking-[0.15em] sm:flex"
            >
              VIEW EVERYTHING

              <ArrowUpRight size={15} />
            </Link>
          </div>

          {/* COLLECTION CARDS */}

          <div className="grid grid-cols-2 gap-3 sm:gap-5">
            {collections.map((collection) => {
              const category = categoryMap.get(
                collection.name.toLowerCase()
              );

              const image = category?.image_url;

              return (
                <Link
                  href={collection.href}
                  key={collection.name}
                  className="group relative block aspect-[3/4] overflow-hidden bg-[#B9AEA1] sm:aspect-[4/5]"
                >
                  {/* COLLECTION IMAGE */}

                  {image ? (
                    <img
                      src={image}
                      alt={
                        category?.name ||
                        collection.name
                      }
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${collection.background}`}
                    />
                  )}

                  {/* IMAGE OVERLAY */}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/5 to-transparent" />

                  {/* COLLECTION CONTENT */}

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
                      {category?.headline ||
                        collection.name}
                    </h3>

                    <p className="mt-3 text-[7px] tracking-[0.18em] text-white/75 sm:text-[9px]">
                      {category?.subtitle ||
                        collection.subtitle}
                    </p>

                    <span className="mt-6 inline-flex border-b border-white/70 pb-2 text-[8px] font-semibold tracking-[0.2em] sm:text-[9px]">
                      EXPLORE COLLECTION
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* ALL COLLECTION LINK */}

          <Link
            href="/collections/all-pieces"
            className="mt-4 flex min-h-14 items-center justify-between bg-[#D8ED83] px-5 text-[9px] font-bold tracking-[0.18em] text-[#24221F] transition-colors hover:bg-[#C9E16D] sm:px-8"
          >
            ALL COLLECTION

            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* ===================================================
          FEATURED PRODUCTS
          =================================================== */}

      <section className="bg-[#EEE9E1] px-5 py-20 sm:px-10 sm:py-28 md:px-16">
        <div className="mx-auto max-w-[1450px]">

          {/* PRODUCTS HEADER */}

          <div className="mb-10 flex items-end justify-between gap-4 sm:mb-14">
            <div>
              <p className="mb-3 text-[9px] font-semibold tracking-[0.3em] text-[#827D75]">
                THE LATEST OBSESSION
              </p>

              <h2 className="font-serif text-4xl tracking-[-0.04em] sm:text-6xl">
                New & Noted.
              </h2>
            </div>

            <Link
              href="/collections/all-pieces"
              className="group mb-1 inline-flex items-center gap-2 text-[8px] font-semibold tracking-[0.16em] sm:text-[9px]"
            >
              SHOP ALL

              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>

          {/* PRODUCTS LOADING */}

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {[1, 2, 3, 4].map((item) => (
                <div key={item}>
                  <div className="aspect-[3/4] animate-pulse bg-[#D8D0C5]" />

                  <div className="mt-4 h-3 w-2/3 animate-pulse bg-[#D8D0C5]" />

                  <div className="mt-3 h-3 w-1/3 animate-pulse bg-[#D8D0C5]" />
                </div>
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (

            /* PRODUCTS GRID */

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-6">
              {featuredProducts.map((product, index) => (
                <motion.article
                  key={product.id}
                  initial={
                    reducedMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 20,
                        }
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
                    {/* PRODUCT IMAGE */}

                    <div className="relative aspect-[3/4] overflow-hidden bg-[#D8D0C5]">
                      <img
                        src={product.image}
                        alt={product.name}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.045]"
                      />

                      {/* NEW LABEL */}

                      {product.isNew && (
                        <span className="absolute left-3 top-3 bg-[#D8ED83] px-3 py-2 text-[8px] font-bold tracking-[0.13em] text-[#24221F]">
                          NEW
                        </span>
                      )}

                      {/* SOLD OUT LABEL */}

                      {!product.isAvailable && (
                        <span className="absolute bottom-3 left-3 bg-[#24221F] px-3 py-2 text-[8px] tracking-[0.13em] text-white">
                          SOLD OUT
                        </span>
                      )}

                      {/* QUICK LINK */}

                      <span className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F1EB] text-[#24221F] opacity-0 transition-all duration-300 group-hover:opacity-100">
                        <ArrowUpRight size={17} />
                      </span>
                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div className="flex items-start justify-between gap-2 pt-4">
                      <div>
                        <h3 className="text-[11px] font-semibold tracking-wide sm:text-sm">
                          {product.name}
                        </h3>

                        <p className="mt-1 text-[10px] text-[#77716A]">
                          {product.subtitle}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-[10px] sm:text-xs">
                        {product.price.toLocaleString("en-EG")} EGP
                      </p>
                    </div>

                    {/* PRODUCT COLORS */}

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

            /* EMPTY PRODUCTS */

            <div className="py-16 text-center">
              <p className="font-serif text-3xl">
                Something new is coming.
              </p>

              <p className="mt-3 text-xs text-[#77716A]">
                Our next collection is on its way.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ===================================================
          BRAND STATEMENT
          =================================================== */}

      <section className="relative overflow-hidden bg-[#24221F] px-6 py-24 text-[#F5F1EB] sm:px-12 sm:py-36">

        {/* DECORATIVE CIRCLES */}

        <div className="pointer-events-none absolute -right-20 -top-32 h-[420px] w-[420px] rounded-full border border-white/10 sm:h-[600px] sm:w-[600px]" />

        <div className="pointer-events-none absolute -right-8 -top-20 h-[300px] w-[300px] rounded-full border border-white/10 sm:h-[460px] sm:w-[460px]" />

        {/* BRAND CONTENT */}

        <div className="relative mx-auto max-w-[1200px]">
          <p className="mb-8 text-[9px] font-semibold tracking-[0.35em] text-[#D8ED83]">
            MORE THAN WHAT YOU WEAR
          </p>

          <h2 className="max-w-[1050px] font-serif text-5xl leading-[0.98] tracking-[-0.045em] sm:text-7xl md:text-[7rem]">
            Not made to fit in.

            <span className="block italic text-[#D8ED83]">
              Made to feel like you.
            </span>
          </h2>

          <div className="mt-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <p className="max-w-[360px] text-xs leading-7 text-white/55">
              A little unexpected. Always considered.
              Never just another outfit.
            </p>

            <Link
              href="/about"
              className="group inline-flex w-fit items-center gap-5 border-b border-white/50 pb-3 text-[9px] font-semibold tracking-[0.2em] transition hover:border-[#D8ED83] hover:text-[#D8ED83]"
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

      {/* ===================================================
          FOOTER
          =================================================== */}

      <footer className="bg-[#F5F1EB] px-6 pb-8 pt-16 sm:px-10 md:px-16">
        <div className="mx-auto max-w-[1450px]">

          {/* FOOTER MAIN GRID */}

          <div className="grid gap-12 border-b border-[#D9D1C7] pb-14 sm:grid-cols-2 md:grid-cols-4">

            {/* BRAND */}

            <div className="sm:col-span-2">
              <Link
                href="/"
                className="font-serif text-5xl tracking-[0.12em]"
              >
                TALA
              </Link>

              <p className="mt-5 max-w-[300px] text-[10px] leading-6 tracking-wide text-[#77716A]">
                Contemporary fashion. Distinctive energy.
                A signature of your own.
              </p>
            </div>

            {/* EXPLORE */}

            <div>
              <p className="mb-5 text-[9px] font-bold tracking-[0.2em]">
                EXPLORE
              </p>

              <div className="flex flex-col gap-3 text-[10px] text-[#77716A]">
                <Link href="/collections/sets">
                  Sets
                </Link>

                <Link href="/collections/jackets">
                  Jackets
                </Link>

                <Link href="/collections/all-pieces">
                  All Collection
                </Link>
              </div>
            </div>

            {/* TALA LINKS */}

            <div>
              <p className="mb-5 text-[9px] font-bold tracking-[0.2em]">
                TALA
              </p>

              <div className="flex flex-col gap-3 text-[10px] text-[#77716A]">
                <Link href="/about">
                  Our Story
                </Link>

                <Link href="/contact">
                  Contact
                </Link>

                <Link href="/policies">
                  Policies
                </Link>

                <Link href="/faq">
                  FAQ
                </Link>
              </div>
            </div>
          </div>

          {/* FOOTER BOTTOM */}

          <div className="flex flex-col justify-between gap-3 pt-6 text-[8px] tracking-[0.15em] text-[#8A8178] sm:flex-row">
            <p>
              © {new Date().getFullYear()} TALA. ALL RIGHTS RESERVED.
            </p>

            <p>
              MADE TO BE YOURS.
            </p>
          </div>
        </div>
      </footer>

      {/* ===================================================
          SIDE MENU
          =================================================== */}

      <AnimatePresence>
        {menuOpen && (
          <>
            {/* MENU BACKDROP */}

            <motion.button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              className="fixed inset-0 z-40 bg-black/55"
            />

            {/* MENU PANEL */}

            <motion.aside
              initial={{
                x: "-100%",
              }}
              animate={{
                x: 0,
              }}
              exit={{
                x: "-100%",
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.45,
                ease: EASE,
              }}
              className="fixed inset-y-0 left-0 z-50 flex w-[min(88%,460px)] flex-col bg-[#F5F1EB] px-7 pb-8 pt-7 text-[#24221F] shadow-2xl sm:px-10"
            >

              {/* MENU HEADER */}

              <div className="flex items-center justify-between border-b border-[#D9D1C7] pb-7">
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="font-serif text-3xl tracking-[0.2em]"
                >
                  TALA
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center border border-[#D9D1C7] transition-colors hover:bg-[#24221F] hover:text-white"
                >
                  <X size={19} />
                </button>
              </div>

              {/* MENU LINKS */}

              <nav className="mt-10 flex flex-1 flex-col">
                {menuItems.map((item, index) => (
                  <Link
                    key={item.href + item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="group flex items-center justify-between border-b border-[#D9D1C7] py-5 font-serif text-2xl transition-colors hover:text-[#827D75] sm:text-3xl"
                  >
                    <span>
                      {item.label}
                    </span>

                    <span className="text-[9px] font-sans tracking-widest text-[#A99A89]">
                      0{index + 1}
                    </span>
                  </Link>
                ))}
              </nav>

              {/* MENU FOOTER */}

              <div className="flex items-center justify-between pt-8 text-[9px] tracking-[0.2em] text-[#77716A]">
                <span>
                  TALA LUXURY FASHION
                </span>

                <span>
                  EST. TALA
                </span>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </main>
  );
}
