
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type TouchEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
  Truck,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ProductCard from "@/components/products/ProductCard";

import type { Product } from "@/data/products";
import {
  addToTalaCart,
  useCartCount,
} from "@/lib/tala-cart";
import { getTalaProducts } from "@/lib/tala-products";

type ProductDetailsData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  main_image: string | null;
  images: string[] | null;
};

type Variant = {
  id: string;
  size: string | null;
  color: string | null;
  color_code: string | null;
  stock_quantity: number;
  price_override: number | null;
  image_url: string | null;
  is_active: boolean;
};

type AccordionKey = "description" | "delivery" | "care";

const THEME = {
  page: "#B8AA98",
  surface: "#A99A88",
  surfaceDark: "#998A78",
  ink: "#292923",
  muted: "#625B50",
  lime: "#D8ED83",
  cream: "#E5D9C9",
  border: "rgba(41,39,35,0.22)",
  dark: "#24221F",
};

const FAVORITES_KEY = "tala-favorites";
const RECENT_KEY = "tala-recently-viewed";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(price);

function uniqueImages(values: Array<string | null | undefined>) {
  return Array.from(
    new Set(
      values
        .filter(
          (value): value is string =>
            typeof value === "string" &&
            value.trim().length > 0
        )
        .map((value) => value.trim())
    )
  );
}

function readStorageArray(key: string): string[] {
  try {
    const value = window.localStorage.getItem(key);
    if (!value) return [];

    const parsed: unknown = JSON.parse(value);

    return Array.isArray(parsed)
      ? parsed.filter(
          (item): item is string => typeof item === "string"
        )
      : [];
  } catch {
    return [];
  }
}

function saveStorageArray(key: string, values: string[]) {
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify(values)
    );
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

function SectionLabel({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <p className="flex items-center gap-3 text-[9px] font-bold uppercase tracking-[0.3em] text-[#59633D]">
      <span className="h-px w-7 bg-[#59633D]" />
      {children}
    </p>
  );
}

function ProductDivider() {
  return <div className="h-px w-full bg-[#292923]/20" />;
}

export default function ProductDetails({
  product,
  variants,
  images,
}: {
  product: ProductDetailsData;
  variants: Variant[];
  images: string[];
}) {
  const cartCount = useCartCount();

  const activeVariants = useMemo(
    () => variants.filter((variant) => variant.is_active),
    [variants]
  );

  const availableVariants = useMemo(
    () =>
      activeVariants.filter(
        (variant) => Number(variant.stock_quantity) > 0
      ),
    [activeVariants]
  );

  const sizes = useMemo(
    () =>
      Array.from(
        new Set(
          activeVariants
            .map((variant) => variant.size?.trim())
            .filter((size): size is string => Boolean(size))
        )
      ),
    [activeVariants]
  );

  const colors = useMemo(
    () =>
      Array.from(
        new Set(
          activeVariants
            .map((variant) => variant.color?.trim())
            .filter((color): color is string => Boolean(color))
        )
      ),
    [activeVariants]
  );

  const [selectedVariant, setSelectedVariant] =
    useState<Variant | null>(
      availableVariants[0] ?? activeVariants[0] ?? null
    );

  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [message, setMessage] = useState("");
  const [messageIsError, setMessageIsError] = useState(false);
  const [isAdded, setIsAdded] = useState(false);

  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const [touchStart, setTouchStart] = useState<number | null>(null);

  const [isFavorite, setIsFavorite] = useState(false);
  const [shareMessage, setShareMessage] = useState("");

  const [openAccordion, setOpenAccordion] =
    useState<AccordionKey | null>("description");

  const [recommendations, setRecommendations] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [recommendationsLoading, setRecommendationsLoading] =
    useState(true);

  const selectedColor = selectedVariant?.color ?? null;

  const selectedColorImages = useMemo(
    () =>
      uniqueImages(
        activeVariants
          .filter(
            (variant) =>
              variant.color === selectedColor &&
              Boolean(variant.image_url)
          )
          .map((variant) => variant.image_url)
      ),
    [activeVariants, selectedColor]
  );

  const galleryImages = useMemo(() => {
    const generalImages = uniqueImages([
      product.main_image,
      ...(product.images ?? []),
      ...images,
    ]);

    if (selectedColorImages.length === 0) {
      return generalImages;
    }

    return uniqueImages([
      ...selectedColorImages,
      ...generalImages,
    ]);
  }, [
    product.main_image,
    product.images,
    images,
    selectedColorImages,
  ]);

  const currentImage =
    (selectedImage && galleryImages.includes(selectedImage)
      ? selectedImage
      : "") ||
    selectedVariant?.image_url ||
    galleryImages[0] ||
    "";

  const currentImageIndex = Math.max(
    0,
    galleryImages.indexOf(currentImage)
  );

  const currentPrice =
    selectedVariant?.price_override != null &&
    Number(selectedVariant.price_override) > 0
      ? Number(selectedVariant.price_override)
      : Number(product.price);

  const comparePrice = Number(product.compare_at_price ?? 0);

  const hasDiscount = comparePrice > currentPrice;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((comparePrice - currentPrice) / comparePrice) * 100
      )
    : 0;

  const availableStock = Math.max(
    0,
    Number(selectedVariant?.stock_quantity ?? 0)
  );

  const productUnavailable = activeVariants.length === 0;

  const selectedOptionUnavailable =
    !selectedVariant || availableStock <= 0;

  const selectedColorCode =
    activeVariants.find(
      (variant) =>
        variant.color === selectedColor &&
        Boolean(variant.color_code)
    )?.color_code ?? "#D5CEC5";

  const canIncreaseQuantity =
    !selectedOptionUnavailable &&
    quantity < availableStock &&
    quantity < 10;

  const canBuy = !productUnavailable && !selectedOptionUnavailable;

  const chooseInitialVariant = useCallback(() => {
    const initial =
      availableVariants[0] ?? activeVariants[0] ?? null;

    setSelectedVariant(initial);
    setSelectedImage(initial?.image_url ?? "");
    setQuantity(1);
    setMessage("");
    setMessageIsError(false);
    setIsAdded(false);
  }, [availableVariants, activeVariants]);

  useEffect(() => {
    chooseInitialVariant();
  }, [product.id, chooseInitialVariant]);

  useEffect(() => {
    try {
      const favorites = readStorageArray(FAVORITES_KEY);
      setIsFavorite(favorites.includes(product.id));

      const previous = readStorageArray(RECENT_KEY);
      const next = [
        product.id,
        ...previous.filter((id) => id !== product.id),
      ].slice(0, 12);

      saveStorageArray(RECENT_KEY, next);
    } catch {
      // Continue without local personalization.
    }
  }, [product.id]);

  useEffect(() => {
    let cancelled = false;

    async function loadRecommendations() {
      setRecommendationsLoading(true);

      try {
        const allProducts = await getTalaProducts();

        if (cancelled) return;

        const otherProducts = allProducts.filter(
          (item) => item.id !== product.id
        );

        const sameCategory = otherProducts.filter(
          (item) =>
            item.category ===
            (allProducts.find((entry) => entry.id === product.id)
              ?.category ?? "")
        );

        const selected =
          sameCategory.length >= 4
            ? sameCategory
            : [
                ...sameCategory,
                ...otherProducts.filter(
                  (item) =>
                    !sameCategory.some(
                      (same) => same.id === item.id
                    )
                ),
              ];

        setRecommendations(selected.slice(0, 8));

        const recentIds = readStorageArray(RECENT_KEY).filter(
          (id) => id !== product.id
        );

        const recent = recentIds
          .map((id) =>
            allProducts.find((item) => item.id === id)
          )
          .filter((item): item is Product => Boolean(item))
          .slice(0, 4);

        setRecentProducts(recent);
      } catch {
        if (!cancelled) {
          setRecommendations([]);
          setRecentProducts([]);
        }
      } finally {
        if (!cancelled) {
          setRecommendationsLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  useEffect(() => {
    if (!isAdded) return;

    const timeout = window.setTimeout(() => {
      setIsAdded(false);
    }, 2400);

    return () => window.clearTimeout(timeout);
  }, [isAdded]);

  useEffect(() => {
    if (!shareMessage) return;

    const timeout = window.setTimeout(() => {
      setShareMessage("");
    }, 2200);

    return () => window.clearTimeout(timeout);
  }, [shareMessage]);

  useEffect(() => {
    if (!isGalleryOpen && !isSizeGuideOpen) return;

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsGalleryOpen(false);
        setIsSizeGuideOpen(false);
      }

      if (isGalleryOpen && event.key === "ArrowRight") {
        showNextImage();
      }

      if (isGalleryOpen && event.key === "ArrowLeft") {
        showPreviousImage();
      }
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  function showNextImage() {
    if (galleryImages.length < 2) return;

    const nextIndex =
      (currentImageIndex + 1) % galleryImages.length;

    setSelectedImage(galleryImages[nextIndex]);
  }

  function showPreviousImage() {
    if (galleryImages.length < 2) return;

    const previousIndex =
      (currentImageIndex - 1 + galleryImages.length) %
      galleryImages.length;

    setSelectedImage(galleryImages[previousIndex]);
  }

  function handleTouchStart(
    event: TouchEvent<HTMLDivElement>
  ) {
    setTouchStart(event.touches[0]?.clientX ?? null);
  }

  function handleTouchEnd(
    event: TouchEvent<HTMLDivElement>
  ) {
    if (touchStart === null) return;

    const end = event.changedTouches[0]?.clientX;

    if (typeof end !== "number") {
      setTouchStart(null);
      return;
    }

    const distance = touchStart - end;

    if (Math.abs(distance) > 45) {
      if (distance > 0) showNextImage();
      else showPreviousImage();
    }

    setTouchStart(null);
  }

  function chooseSize(size: string) {
    const sameColor = activeVariants.filter(
      (variant) =>
        variant.size === size &&
        variant.color === selectedVariant?.color
    );

    const options =
      sameColor.length > 0
        ? sameColor
        : activeVariants.filter(
            (variant) => variant.size === size
          );

    const nextVariant =
      options.find(
        (variant) => Number(variant.stock_quantity) > 0
      ) ??
      options[0] ??
      null;

    setSelectedVariant(nextVariant);

    setSelectedImage(
      nextVariant?.image_url ||
        selectedColorImages[0] ||
        product.main_image ||
        images[0] ||
        ""
    );

    setQuantity(1);
    setIsAdded(false);

    if (
      nextVariant &&
      Number(nextVariant.stock_quantity) <= 0
    ) {
      setMessage("This size is currently unavailable.");
      setMessageIsError(true);
    } else {
      setMessage("");
      setMessageIsError(false);
    }
  }

  function chooseColor(color: string) {
    const sameSize = activeVariants.filter(
      (variant) =>
        variant.color === color &&
        variant.size === selectedVariant?.size
    );

    const options =
      sameSize.length > 0
        ? sameSize
        : activeVariants.filter(
            (variant) => variant.color === color
          );

    const nextVariant =
      options.find(
        (variant) => Number(variant.stock_quantity) > 0
      ) ??
      options[0] ??
      null;

    const colorImage =
      nextVariant?.image_url ||
      activeVariants.find(
        (variant) =>
          variant.color === color &&
          Boolean(variant.image_url)
      )?.image_url ||
      product.main_image ||
      images[0] ||
      "";

    setSelectedVariant(nextVariant);
    setSelectedImage(colorImage);
    setQuantity(1);
    setIsAdded(false);

    if (
      nextVariant &&
      Number(nextVariant.stock_quantity) <= 0
    ) {
      setMessage("This color and size are currently unavailable.");
      setMessageIsError(true);
    } else {
      setMessage("");
      setMessageIsError(false);
    }
  }

  function addProductToCart() {
    setMessage("");
    setMessageIsError(false);

    if (!selectedVariant) {
      setMessage("Please select an available option.");
      setMessageIsError(true);
      return;
    }

    if (availableStock <= 0) {
      setMessage("This option is sold out.");
      setMessageIsError(true);
      return;
    }

    if (quantity > availableStock) {
      setMessage(`Only ${availableStock} item(s) are available.`);
      setMessageIsError(true);
      return;
    }

    addToTalaCart({
      productId: product.id,
      name: product.name,
      price: currentPrice,
      quantity,
      image: currentImage,
      size: selectedVariant.size ?? "One Size",
      color: selectedVariant.color ?? "Default",
    });

    setIsAdded(true);
    setMessage("Added to your bag successfully.");
  }

  function toggleFavorite() {
    const nextFavorite = !isFavorite;
    setIsFavorite(nextFavorite);

    try {
      const favorites = readStorageArray(FAVORITES_KEY);

      const next = nextFavorite
        ? [...new Set([...favorites, product.id])]
        : favorites.filter((id) => id !== product.id);

      saveStorageArray(FAVORITES_KEY, next);
    } catch {
      setMessage("Favorites are unavailable in this browser.");
      setMessageIsError(true);
    }
  }

  async function shareProduct() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Discover ${product.name} at TALA.`,
          url,
        });

        return;
      }

      await navigator.clipboard.writeText(url);
      setShareMessage("Product link copied");
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        setShareMessage("Product link copied");
      } catch {
        setShareMessage("Unable to share this link");
      }
    }
  }

  function addRecommendedProduct(item: Product) {
    const variant = (item.variants ?? []).find(
      (entry) =>
        entry.is_active &&
        Number(entry.stock_quantity) > 0
    );

    if (!variant) return;

    addToTalaCart({
      productId: item.id,
      name: item.name,
      price:
        variant.price_override != null &&
        Number(variant.price_override) > 0
          ? Number(variant.price_override)
          : item.price,
      quantity: 1,
      image: item.image,
      size: variant.size || "One Size",
      color: variant.color || "Default",
    });
  }

  function toggleAccordion(key: AccordionKey) {
    setOpenAccordion((current) =>
      current === key ? null : key
    );
  }

  const discountLabel = hasDiscount
    ? `${discountPercentage}% OFF`
    : null;

  return (
    <main
      className="min-h-screen overflow-x-clip text-[#292923]"
      style={{ backgroundColor: THEME.page }}
    >
      <Header />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mx-auto flex max-w-[1600px] items-center gap-2 overflow-hidden px-5 py-5 text-[9px] uppercase tracking-[0.15em] text-[#625B50] sm:px-8 lg:px-12"
      >
        <Link href="/" className="shrink-0 hover:text-[#292923]">
          Home
        </Link>

        <ChevronRight size={12} className="shrink-0" />

        <Link
          href="/collections"
          className="shrink-0 hover:text-[#292923]"
        >
          Collections
        </Link>

        <ChevronRight size={12} className="shrink-0" />

        <span className="truncate text-[#292923]">
          {product.name}
        </span>
      </nav>

      {/* Main product experience */}
      <section className="mx-auto max-w-[1600px] px-4 pb-20 sm:px-8 lg:px-12 lg:pb-28">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(390px,0.8fr)] lg:gap-14 xl:gap-20">
          {/* LEFT: Gallery */}
          <div className="min-w-0">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[76px_minmax(0,1fr)] lg:gap-4">
              {/* Desktop thumbnails */}
              {galleryImages.length > 1 && (
                <div className="order-2 hidden max-h-[820px] flex-col gap-3 overflow-y-auto sm:order-1 sm:flex">
                  {galleryImages.map((image, index) => {
                    const active = image === currentImage;

                    return (
                      <button
                        key={`${image}-${index}`}
                        type="button"
                        onClick={() => setSelectedImage(image)}
                        aria-label={`View image ${index + 1}`}
                        aria-pressed={active}
                        className="relative shrink-0 overflow-hidden border transition duration-300"
                        style={{
                          borderColor: active
                            ? THEME.ink
                            : "transparent",
                          opacity: active ? 1 : 0.62,
                        }}
                      >
                        <img
                          src={image}
                          alt={`${product.name} view ${index + 1}`}
                          loading="lazy"
                          className="aspect-[3/4] w-full object-cover transition duration-500 hover:scale-105"
                        />

                        {active && (
                          <span className="absolute bottom-0 left-0 h-[3px] w-full bg-[#D8ED83]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Main image */}
              <div
                className="group relative order-1 min-w-0 overflow-hidden bg-[#A99A88] sm:order-2"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {currentImage ? (
                  <button
                    type="button"
                    onClick={() => setIsGalleryOpen(true)}
                    aria-label="Open full-screen product gallery"
                    className="relative block w-full cursor-zoom-in text-left"
                  >
                    <img
                      key={currentImage}
                      src={currentImage}
                      alt={`${product.name}${selectedColor ? ` in ${selectedColor}` : ""}`}
                      fetchPriority="high"
                      className="aspect-[4/5] w-full object-cover transition duration-700 group-hover:scale-[1.012]"
                    />

                    <span className="absolute bottom-5 right-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#D8ED83] text-[#292923] shadow-lg transition duration-300 group-hover:bg-[#292923] group-hover:text-[#D8ED83]">
                      <ZoomIn size={18} strokeWidth={1.4} />
                    </span>
                  </button>
                ) : (
                  <div className="flex aspect-[4/5] flex-col items-center justify-center gap-3 text-[#292923]/60">
                    <ImageIcon size={30} strokeWidth={1} />
                    <span className="text-[9px] uppercase tracking-[0.2em]">
                      Image coming soon
                    </span>
                    <span className="font-serif text-4xl tracking-[0.2em]">
                      TALA
                    </span>
                  </div>
                )}

                <div className="pointer-events-none absolute bottom-5 left-5 text-[8px] font-semibold uppercase tracking-[0.25em] text-white drop-shadow">
                  TALA — LUXURY FASHION
                </div>

                {selectedColor && (
                  <div className="absolute right-5 top-5 rounded-full border border-white/40 bg-[#292923]/75 px-4 py-2 text-[9px] uppercase tracking-[0.18em] text-white backdrop-blur-md">
                    {selectedColor}
                  </div>
                )}

                {hasDiscount && (
                  <div className="absolute left-5 top-5 bg-[#D8ED83] px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#292923]">
                    {discountLabel}
                  </div>
                )}

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPreviousImage}
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#292923]/80 text-[#D8ED83] opacity-100 transition hover:bg-[#D8ED83] hover:text-[#292923] sm:left-5 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <ArrowLeft size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={showNextImage}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#292923]/80 text-[#D8ED83] opacity-100 transition hover:bg-[#D8ED83] hover:text-[#292923] sm:right-5 sm:opacity-0 sm:group-hover:opacity-100"
                    >
                      <ArrowRight size={17} />
                    </button>

                    <span className="absolute bottom-5 right-[68px] rounded-full bg-[#292923]/75 px-3 py-1.5 text-[9px] tracking-[0.15em] text-white">
                      {currentImageIndex + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Mobile thumbnails */}
            {galleryImages.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2 sm:hidden">
                {galleryImages.map((image, index) => {
                  const active = image === currentImage;

                  return (
                    <button
                      key={`${image}-mobile-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(image)}
                      aria-label={`View image ${index + 1}`}
                      aria-pressed={active}
                      className="relative w-[68px] shrink-0 overflow-hidden border"
                      style={{
                        borderColor: active
                          ? THEME.ink
                          : "transparent",
                        opacity: active ? 1 : 0.65,
                      }}
                    >
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="aspect-[3/4] w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Gallery footer */}
            <div className="mt-4 flex items-center justify-between text-[9px] font-medium uppercase tracking-[0.16em] text-[#625B50]">
              <span>
                {galleryImages.length} product view
                {galleryImages.length === 1 ? "" : "s"}
              </span>

              <button
                type="button"
                onClick={() => setIsGalleryOpen(true)}
                disabled={galleryImages.length === 0}
                className="flex items-center gap-2 transition hover:text-[#292923] disabled:opacity-40"
              >
                <ZoomIn size={13} />
                Explore gallery
              </button>
            </div>

            {/* Editorial statement */}
            <div className="mt-12 hidden border-y border-[#292923]/20 py-8 sm:block lg:mt-16">
              <p className="font-serif text-2xl leading-relaxed tracking-[-0.02em] text-[#292923] lg:text-3xl">
                Made to be worn.
                <br />
                <span className="italic text-[#59633D]">
                  Remembered for the feeling.
                </span>
              </p>

              <div className="mt-5 flex items-center gap-3">
                <span className="h-px w-9 bg-[#59633D]" />
                <span className="text-[8px] font-semibold uppercase tracking-[0.28em] text-[#625B50]">
                  The TALA point of view
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT: Purchase panel */}
          <div className="min-w-0 lg:sticky lg:top-[105px]">
            <div className="flex items-center justify-between gap-4">
              <SectionLabel>TALA COLLECTION</SectionLabel>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleFavorite}
                  aria-label={
                    isFavorite
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                  aria-pressed={isFavorite}
                  className="flex h-10 w-10 items-center justify-center border border-[#292923]/20 transition hover:bg-[#D8ED83]"
                >
                  <Heart
                    size={18}
                    strokeWidth={1.4}
                    fill={isFavorite ? THEME.ink : "none"}
                  />
                </button>

                <button
                  type="button"
                  onClick={shareProduct}
                  aria-label="Share product"
                  className="flex h-10 w-10 items-center justify-center border border-[#292923]/20 transition hover:bg-[#D8ED83]"
                >
                  <Share2 size={17} strokeWidth={1.4} />
                </button>
              </div>
            </div>

            <h1 className="mt-6 font-serif text-[34px] font-normal leading-[1.12] tracking-[-0.045em] text-[#292923] sm:text-[42px] lg:text-[48px]">
              {product.name}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="text-xl font-semibold tracking-wide text-[#292923]">
                {formatPrice(currentPrice)}
              </span>

              {hasDiscount && (
                <>
                  <span className="text-sm text-[#625B50] line-through">
                    {formatPrice(comparePrice)}
                  </span>

                  <span className="bg-[#D8ED83] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#292923]">
                    Save {discountPercentage}%
                  </span>
                </>
              )}
            </div>

            <p className="mt-5 max-w-xl text-[13px] leading-8 text-[#514A40]">
              {product.description?.trim() ||
                "Discover this piece from the TALA collection."}
            </p>

            <ProductDivider />

            {/* Color selection */}
            {colors.length > 0 && (
              <div className="py-7">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.2em]">
                      Select your color
                    </h2>

                    <p className="mt-1.5 text-xs text-[#59633D]">
                      {selectedColor || "Choose a color"}
                    </p>
                  </div>

                  {selectedColor && (
                    <span
                      className="h-7 w-7 rounded-full border border-[#292923]/25 shadow-sm"
                      style={{
                        backgroundColor: selectedColorCode,
                      }}
                    />
                  )}
                </div>

                <div className="flex flex-wrap gap-3">
                  {colors.map((color) => {
                    const matching = activeVariants.filter(
                      (variant) => variant.color === color
                    );

                    const relevant = matching.filter(
                      (variant) =>
                        !selectedVariant?.size ||
                        variant.size === selectedVariant.size
                    );

                    const options =
                      relevant.length > 0 ? relevant : matching;

                    const soldOut = !options.some(
                      (variant) =>
                        Number(variant.stock_quantity) > 0
                    );

                    const colorCode =
                      matching.find(
                        (variant) => variant.color_code
                      )?.color_code ?? "#D5CEC5";

                    const selected =
                      selectedVariant?.color === color;

                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => chooseColor(color)}
                        aria-label={`Select ${color}`}
                        aria-pressed={selected}
                        title={color}
                        className="group flex flex-col items-center gap-2"
                      >
                        <span
                          className="relative flex h-10 w-10 items-center justify-center rounded-full border transition duration-300"
                          style={{
                            borderColor: selected
                              ? THEME.ink
                              : "transparent",
                          }}
                        >
                          <span
                            className="h-[29px] w-[29px] rounded-full border border-black/15 shadow-sm transition group-hover:scale-105"
                            style={{
                              backgroundColor: colorCode,
                            }}
                          />

                          {selected && (
                            <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#292923] text-[#D8ED83]">
                              <Check size={10} />
                            </span>
                          )}

                          {soldOut && (
                            <span className="absolute inset-0 rotate-45 border-t border-[#783F35]" />
                          )}
                        </span>

                        <span className="max-w-[70px] truncate text-[9px] text-[#625B50]">
                          {color}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <ProductDivider />

            {/* Size selection */}
            {sizes.length > 0 && (
              <div className="py-7">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-[10px] font-bold uppercase tracking-[0.2em]">
                      Select your size
                    </h2>

                    <p className="mt-1.5 text-xs text-[#625B50]">
                      {selectedVariant?.size
                        ? `Selected: ${selectedVariant.size}`
                        : "Choose your size"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsSizeGuideOpen(true)}
                    className="flex items-center gap-2 border-b border-[#292923]/40 pb-1 text-[9px] font-semibold uppercase tracking-[0.12em] transition hover:border-[#59633D] hover:text-[#59633D]"
                  >
                    <Ruler size={13} />
                    Size guide
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  {sizes.map((size) => {
                    const matching = activeVariants.filter(
                      (variant) => variant.size === size
                    );

                    const matchingColor = matching.filter(
                      (variant) =>
                        variant.color === selectedVariant?.color
                    );

                    const relevant =
                      matchingColor.length > 0
                        ? matchingColor
                        : matching;

                    const soldOut = !relevant.some(
                      (variant) =>
                        Number(variant.stock_quantity) > 0
                    );

                    const selected =
                      selectedVariant?.size === size;

                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => chooseSize(size)}
                        aria-pressed={selected}
                        className="relative min-w-[58px] border px-4 py-3.5 text-[10px] font-semibold tracking-wide transition duration-300"
                        style={{
                          borderColor: selected
                            ? THEME.ink
                            : "rgba(41,39,35,0.3)",
                          backgroundColor: selected
                            ? THEME.ink
                            : "transparent",
                          color: selected
                            ? THEME.lime
                            : THEME.ink,
                          opacity: soldOut ? 0.55 : 1,
                        }}
                      >
                        <span
                          className={soldOut ? "line-through" : ""}
                        >
                          {size}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <ProductDivider />

            {/* Stock status */}
            <div className="flex min-h-[60px] items-center justify-between gap-3 py-4">
              {productUnavailable ? (
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#783F35]">
                  Product unavailable
                </p>
              ) : selectedOptionUnavailable ? (
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#783F35]">
                  This option is sold out
                </p>
              ) : (
                <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#59633D]">
                  <span className="h-2 w-2 rounded-full bg-[#59633D]" />
                  Available for purchase
                </p>
              )}

              {canBuy && availableStock <= 3 && (
                <span className="text-[9px] font-medium text-[#783F35]">
                  Limited availability
                </span>
              )}
            </div>

            {/* Quantity and add to bag */}
            {!productUnavailable && (
              <div className="mt-2">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em]">
                    Quantity
                  </span>

                  <span className="text-[9px] uppercase tracking-[0.12em] text-[#625B50]">
                    Maximum 10 per order
                  </span>
                </div>

                <div className="flex gap-3">
                  <div className="flex h-[58px] w-[132px] shrink-0 items-center justify-between border border-[#292923]/35">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                      onClick={() =>
                        setQuantity((value) =>
                          Math.max(1, value - 1)
                        )
                      }
                      className="flex h-full w-10 items-center justify-center transition hover:bg-[#D8ED83] disabled:opacity-30"
                    >
                      <Minus size={14} />
                    </button>

                    <span className="text-xs font-semibold tabular-nums">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={!canIncreaseQuantity}
                      onClick={() =>
                        setQuantity((value) =>
                          Math.min(
                            availableStock,
                            10,
                            value + 1
                          )
                        )
                      }
                      className="flex h-full w-10 items-center justify-center transition hover:bg-[#D8ED83] disabled:opacity-30"
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={addProductToCart}
                    disabled={!canBuy}
                    className="flex min-h-[58px] min-w-0 flex-1 items-center justify-center gap-2 bg-[#292923] px-3 text-[9px] font-bold uppercase tracking-[0.17em] text-[#D8ED83] transition duration-300 hover:bg-[#D8ED83] hover:text-[#292923] disabled:cursor-not-allowed disabled:opacity-45 sm:gap-3 sm:text-[10px]"
                  >
                    {isAdded ? (
                      <>
                        <Check size={17} />
                        Added to bag
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={17} strokeWidth={1.4} />
                        Add to bag
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>

                {message && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={`mt-4 text-center text-xs ${
                      messageIsError
                        ? "text-[#783F35]"
                        : "text-[#465638]"
                    }`}
                  >
                    {message}
                  </p>
                )}

                {shareMessage && (
                  <p
                    role="status"
                    className="mt-2 text-center text-[10px] text-[#59633D]"
                  >
                    {shareMessage}
                  </p>
                )}

                <p className="mt-4 text-center text-[9px] leading-6 text-[#625B50]">
                  Secure your selection and continue to checkout
                  whenever you are ready.
                </p>
              </div>
            )}

            {/* Purchase reassurance */}
            <div className="mt-8 grid grid-cols-3 border-y border-[#292923]/20 py-5">
              <div className="flex flex-col items-center gap-2 px-2 text-center">
                <Truck size={19} strokeWidth={1.3} />
                <span className="text-[8px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#514A40]">
                  Delivery
                </span>
              </div>

              <div className="flex flex-col items-center gap-2 border-x border-[#292923]/20 px-2 text-center">
                <ShieldCheck size={19} strokeWidth={1.3} />
                <span className="text-[8px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#514A40]">
                  Cash on delivery
                </span>
              </div>

              <div className="flex flex-col items-center gap-2 px-2 text-center">
                <Sparkles size={19} strokeWidth={1.3} />
                <span className="text-[8px] font-semibold uppercase leading-4 tracking-[0.1em] text-[#514A40]">
                  TALA quality
                </span>
              </div>
            </div>

            {/* Product information accordions */}
            <div className="mt-5">
              <div className="border-b border-[#292923]/20">
                <button
                  type="button"
                  onClick={() => toggleAccordion("description")}
                  aria-expanded={openAccordion === "description"}
                  className="flex min-h-[58px] w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                    Product details
                  </span>

                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${
                      openAccordion === "description"
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {openAccordion === "description" && (
                  <div className="pb-6 text-[12px] leading-8 text-[#514A40]">
                    {product.description?.trim() ||
                      "Discover the piece and make it part of your own style."}
                  </div>
                )}
              </div>

              <div className="border-b border-[#292923]/20">
                <button
                  type="button"
                  onClick={() => toggleAccordion("delivery")}
                  aria-expanded={openAccordion === "delivery"}
                  className="flex min-h-[58px] w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                    Delivery & payment
                  </span>

                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${
                      openAccordion === "delivery"
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {openAccordion === "delivery" && (
                  <div className="space-y-3 pb-6 text-[11px] leading-7 text-[#514A40]">
                    <p>
                      Cash on Delivery is available at checkout.
                    </p>
                    <p>
                      Delivery charges are calculated according
                      to your delivery location and order total.
                    </p>
                    <Link
                      href="/contact"
                      className="inline-flex items-center gap-2 border-b border-[#59633D] pb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#59633D]"
                    >
                      Need help?
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                )}
              </div>

              <div className="border-b border-[#292923]/20">
                <button
                  type="button"
                  onClick={() => toggleAccordion("care")}
                  aria-expanded={openAccordion === "care"}
                  className="flex min-h-[58px] w-full items-center justify-between gap-4 text-left"
                >
                  <span className="text-[9px] font-bold uppercase tracking-[0.18em]">
                    Care & support
                  </span>

                  <ChevronDown
                    size={16}
                    className={`transition-transform duration-300 ${
                      openAccordion === "care"
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {openAccordion === "care" && (
                  <div className="pb-6 text-[11px] leading-7 text-[#514A40]">
                    For product-specific care instructions, please
                    contact TALA before washing or treating the item.
                    <Link
                      href="/contact"
                      className="mt-3 inline-flex items-center gap-2 border-b border-[#59633D] pb-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#59633D]"
                    >
                      Contact TALA
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <Link
              href="/collections"
              className="mt-8 inline-flex items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#625B50] transition hover:text-[#292923]"
            >
              <ArrowLeft size={14} />
              Continue exploring
            </Link>
          </div>
        </div>
      </section>

      {/* Brand editorial strip */}
      <section className="relative overflow-hidden bg-[#24221F] px-5 py-16 text-[#F5F1EB] sm:px-10 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-40 h-[380px] w-[380px] rounded-full border border-white/[0.08]" />
        <div className="pointer-events-none absolute -right-12 -top-28 h-[260px] w-[260px] rounded-full border border-white/[0.08]" />

        <div className="relative mx-auto max-w-[1100px] text-center">
          <p className="text-[8px] font-semibold uppercase tracking-[0.4em] text-[#D8ED83]">
            The TALA feeling
          </p>

          <h2 className="mx-auto mt-6 max-w-3xl font-serif text-3xl leading-tight tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            Your style.
            <span className="block italic text-[#D8ED83]">
              Your own statement.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-lg text-[11px] leading-7 text-white/55">
            Discover pieces that bring confidence, character,
            and a little more personality to every day.
          </p>

          <Link
            href="/collections/all-pieces"
            className="mt-9 inline-flex min-h-12 items-center justify-center gap-4 border border-white/30 px-7 text-[9px] font-semibold uppercase tracking-[0.2em] transition hover:border-[#D8ED83] hover:bg-[#D8ED83] hover:text-[#24221F]"
          >
            Discover the collection
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* You may also like */}
      <section className="mx-auto max-w-[1600px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
          <div>
            <SectionLabel>Curated for you</SectionLabel>

            <h2 className="mt-4 font-serif text-3xl tracking-[-0.035em] sm:text-4xl">
              You may also like
            </h2>

            <p className="mt-3 text-[11px] leading-6 text-[#625B50]">
              More pieces from the TALA collection.
            </p>
          </div>

          <Link
            href="/collections/all-pieces"
            className="inline-flex items-center gap-2 border-b border-[#292923]/40 pb-2 text-[9px] font-semibold uppercase tracking-[0.16em] transition hover:border-[#59633D] hover:text-[#59633D]"
          >
            View all
            <ArrowRight size={14} />
          </Link>
        </div>

        {recommendationsLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="aspect-[3/4] bg-[#A99A88]" />
                <div className="mt-4 h-3 w-2/3 bg-[#A99A88]" />
                <div className="mt-3 h-3 w-1/3 bg-[#A99A88]" />
              </div>
            ))}
          </div>
        ) : recommendations.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {recommendations.slice(0, 4).map((item, index) => (
              <ProductCard
                key={item.id}
                product={item}
                index={index}
                onAddToCart={addRecommendedProduct}
              />
            ))}
          </div>
        ) : (
          <div className="border border-[#292923]/15 px-5 py-12 text-center">
            <p className="font-serif text-xl">
              More TALA pieces are coming.
            </p>
            <Link
              href="/collections/all-pieces"
              className="mt-5 inline-flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#59633D]"
            >
              Explore the collection
              <ArrowRight size={13} />
            </Link>
          </div>
        )}
      </section>

      {/* Recently viewed */}
      {recentProducts.length > 0 && (
        <section className="border-t border-[#292923]/15 bg-[#A99A88]/55">
          <div className="mx-auto max-w-[1600px] px-5 py-14 sm:px-8 lg:px-12">
            <div className="mb-8">
              <SectionLabel>Your journey</SectionLabel>

              <h2 className="mt-4 font-serif text-3xl tracking-[-0.035em]">
                Recently viewed
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:gap-6">
              {recentProducts.slice(0, 4).map((item, index) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  index={index}
                  onAddToCart={addRecommendedProduct}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full-screen image gallery */}
      {isGalleryOpen && galleryImages.length > 0 && (
        <div
          className="fixed inset-0 z-[120] flex flex-col bg-[#171714]/[0.98] text-white"
          role="dialog"
          aria-modal="true"
          aria-label="Product image gallery"
        >
          <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/10 px-5 sm:px-8">
            <div>
              <p className="text-[9px] uppercase tracking-[0.25em] text-[#D8ED83]">
                TALA — PRODUCT GALLERY
              </p>

              <p className="mt-1 max-w-[220px] truncate text-xs text-white/80">
                {product.name}
              </p>
            </div>

            <div className="flex items-center gap-5">
              <span className="text-[10px] tracking-[0.2em] text-white/60">
                {currentImageIndex + 1} / {galleryImages.length}
              </span>

              <button
                type="button"
                onClick={() => setIsGalleryOpen(false)}
                aria-label="Close gallery"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 transition hover:bg-white/10"
              >
                <X size={19} strokeWidth={1.4} />
              </button>
            </div>
          </div>

          <div
            className="relative flex min-h-0 flex-1 items-center justify-center px-3 py-5 sm:px-16"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={showPreviousImage}
                aria-label="Previous image"
                className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 transition hover:bg-white/15 sm:left-7 sm:h-14 sm:w-14"
              >
                <ArrowLeft size={20} strokeWidth={1.3} />
              </button>
            )}

            <img
              key={`gallery-${currentImage}`}
              src={currentImage}
              alt={`${product.name} image ${currentImageIndex + 1}`}
              className="max-h-full max-w-full select-none object-contain"
              draggable={false}
            />

            {galleryImages.length > 1 && (
              <button
                type="button"
                onClick={showNextImage}
                aria-label="Next image"
                className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 transition hover:bg-white/15 sm:right-7 sm:h-14 sm:w-14"
              >
                <ArrowRight size={20} strokeWidth={1.3} />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center justify-center gap-2 overflow-x-auto border-t border-white/10 px-4 py-4">
            {galleryImages.map((image, index) => {
              const active = currentImage === image;

              return (
                <button
                  key={`${image}-lightbox-${index}`}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={`Open image ${index + 1}`}
                  aria-pressed={active}
                  className="h-[62px] w-[48px] shrink-0 overflow-hidden border transition sm:h-[72px] sm:w-[56px]"
                  style={{
                    borderColor: active
                      ? THEME.lime
                      : "rgba(255,255,255,0.12)",
                    opacity: active ? 1 : 0.45,
                  }}
                >
                  <img
                    src={image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              );
            })}
          </div>

          <p className="pb-4 text-center text-[8px] uppercase tracking-[0.2em] text-white/35">
            Swipe to explore · Press ESC to close
          </p>
        </div>
      )}

      {/* Size guide */}
      {isSizeGuideOpen && (
        <div
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tala-size-guide-title"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsSizeGuideOpen(false);
            }
          }}
        >
          <div className="relative max-h-[85vh] w-full max-w-[520px] overflow-y-auto bg-[#B8AA98] p-6 shadow-2xl sm:p-9">
            <button
              type="button"
              onClick={() => setIsSizeGuideOpen(false)}
              aria-label="Close size guide"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border border-[#292923]/20 transition hover:bg-[#D8ED83]"
            >
              <X size={18} />
            </button>

            <SectionLabel>Find your fit</SectionLabel>

            <h2
              id="tala-size-guide-title"
              className="mt-5 font-serif text-3xl"
            >
              Size guide
            </h2>

            <p className="mt-4 text-[12px] leading-7 text-[#514A40]">
              Available sizes for this piece are shown below.
              Choose the size that you usually feel most
              comfortable wearing.
            </p>

            <div className="mt-7 border-y border-[#292923]/20">
              <div className="grid grid-cols-[1fr_auto] gap-4 py-4 text-[9px] font-bold uppercase tracking-[0.15em]">
                <span>Available size</span>
                <span>Availability</span>
              </div>

              {sizes.map((size) => {
                const matching = activeVariants.filter(
                  (variant) =>
                    variant.size === size &&
                    (!selectedColor ||
                      variant.color === selectedColor)
                );

                const relevant =
                  matching.length > 0
                    ? matching
                    : activeVariants.filter(
                        (variant) => variant.size === size
                      );

                const inStock = relevant.some(
                  (variant) =>
                    Number(variant.stock_quantity) > 0
                );

                return (
                  <div
                    key={size}
                    className="grid grid-cols-[1fr_auto] items-center gap-4 border-t border-[#292923]/10 py-4"
                  >
                    <span className="text-sm font-semibold">
                      {size}
                    </span>

                    <span
                      className={`text-[9px] font-semibold uppercase tracking-[0.12em] ${
                        inStock
                          ? "text-[#59633D]"
                          : "text-[#783F35]"
                      }`}
                    >
                      {inStock ? "Available" : "Sold out"}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-6 text-[10px] leading-6 text-[#625B50]">
              Need help choosing? Contact our team before placing
              your order. We do not display measurement charts
              unless verified measurements are available for
              the specific product.
            </p>

            <Link
              href="/contact"
              onClick={() => setIsSizeGuideOpen(false)}
              className="mt-6 flex min-h-12 items-center justify-center gap-3 bg-[#292923] px-5 text-[9px] font-bold uppercase tracking-[0.18em] text-[#D8ED83] transition hover:bg-[#D8ED83] hover:text-[#292923]"
            >
              Ask TALA
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      )}

      {/* Mobile sticky purchase bar */}
      {canBuy && !isGalleryOpen && !isSizeGuideOpen && (
        <div className="fixed inset-x-0 bottom-0 z-[75] border-t border-[#292923]/20 bg-[#B8AA98]/95 px-4 py-3 shadow-[0_-8px_30px_rgba(41,39,35,0.12)] backdrop-blur-xl sm:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[10px] font-semibold">
                {product.name}
              </p>

              <p className="mt-1 text-xs font-bold tabular-nums">
                {formatPrice(currentPrice)}
              </p>
            </div>

            <button
              type="button"
              onClick={addProductToCart}
              className="flex h-12 shrink-0 items-center justify-center gap-2 bg-[#292923] px-5 text-[9px] font-bold uppercase tracking-[0.15em] text-[#D8ED83] transition active:scale-[0.98]"
            >
              {isAdded ? (
                <>
                  <Check size={15} />
                  Added
                </>
              ) : (
                <>
                  <ShoppingBag size={15} />
                  Add to bag
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pb-20 sm:pb-0">
        <Footer />
      </div>
    </main>
  );
}
