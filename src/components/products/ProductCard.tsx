
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
} from "framer-motion";

import type { ReactNode } from "react";

import {
  Heart,
  Search,
  ShoppingBag,
  Star,
  ArrowUpRight,
} from "lucide-react";

import type { Product } from "@/data/products";

import {
  TALA_HOVER,
  TALA_TAP,
  TALA_TRANSITIONS,
  TALA_VARIANTS,
  TALA_VIEWPORT,
  getTalaStaggerDelay,
} from "@/lib/animations";

/* ============================================================
   TALA PRODUCT CARD
   Central Motion System
   Luxury Editorial × Modern Gen Z

   Features:
   - Shared TALA entrance animation
   - Consistent image interaction
   - Reduced-motion accessibility
   - Grid and list layouts
   - Product badges and pricing
   - Favorites and quick view
   - Cart interaction
   - Responsive image loading
   ============================================================ */

/* ============================================================
   01. TYPES
   ============================================================ */

type ProductCardProps = {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  index?: number;
  viewMode?: "grid" | "list";
};

type ProductImageProps = {
  product: Product;
  index: number;
  favoriteButton: ReactNode;
  quickViewButton: ReactNode;
  reduceMotion: boolean;
};

/* ============================================================
   02. DESIGN CONSTANTS
   ============================================================ */

const COLORS = {
  charcoal: "#292923",
  charcoalDeep: "#24221F",
  taupe: "#A99A88",
  muted: "#8C7862",
  lime: "#D8ED83",
  imageBackground: "#E6DED3",
  imageLight: "#EDE6DC",
  imageDark: "#D8CCBD",
} as const;

const IMAGE_SIZES =
  "(max-width: 640px) 48vw, (max-width: 1024px) 33vw, (max-width: 1500px) 30vw, 420px";

const IMAGE_QUALITY = 82;

/* ============================================================
   03. PRICE FORMATTER
   ============================================================ */

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(price);

/* ============================================================
   04. PRODUCT URL
   ============================================================ */

function getProductUrl(product: Product): string {
  return `/products/${encodeURIComponent(
    product.slug || product.id
  )}`;
}

/* ============================================================
   05. PRODUCT BADGES
   ============================================================ */

function ProductBadges({
  product,
}: {
  product: Product;
}) {
  const discount =
    product.oldPrice &&
    product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) /
            product.oldPrice) *
            100
        )
      : 0;

  const hasBadge =
    product.isNew ||
    product.isBestSeller ||
    discount > 0 ||
    !product.isAvailable;

  if (!hasBadge) return null;

  return (
    <div
      className="
        absolute left-3 top-3 z-10
        flex max-w-[75%]
        flex-wrap items-start gap-1.5
      "
    >
      {product.isNew && (
        <span
          className="
            rounded-full
            border border-white/30
            bg-[#F4F0E9]/95
            px-3 py-1.5
            text-[8px] font-semibold
            uppercase tracking-[0.18em]
            text-[#40372F]
            shadow-sm backdrop-blur-md
          "
        >
          New arrival
        </span>
      )}

      {!product.isNew &&
        product.isBestSeller && (
          <span
            className="
              rounded-full
              border border-white/15
              bg-[#292923]/95
              px-3 py-1.5
              text-[8px] font-semibold
              uppercase tracking-[0.18em]
              text-white
              shadow-sm backdrop-blur-md
            "
          >
            Best seller
          </span>
        )}

      {discount > 0 && (
        <span
          className="
            rounded-full
            bg-[#D8ED83]
            px-3 py-1.5
            text-[8px] font-bold
            uppercase tracking-[0.12em]
            text-[#292923]
            shadow-sm
          "
        >
          -{discount}%
        </span>
      )}

      {!product.isAvailable && (
        <span
          className="
            rounded-full
            bg-[#292923]/95
            px-3 py-1.5
            text-[8px] font-semibold
            uppercase tracking-[0.16em]
            text-white shadow-sm
          "
        >
          Sold out
        </span>
      )}
    </div>
  );
}

/* ============================================================
   06. PRODUCT PRICE
   ============================================================ */

function ProductPrice({
  product,
}: {
  product: Product;
}) {
  const hasDiscount =
    Boolean(product.oldPrice) &&
    Number(product.oldPrice) > product.price;

  return (
    <div className="
      flex flex-wrap items-center
      gap-x-2.5 gap-y-1
    ">
      <span className="
        text-[13px]
        font-semibold
        tracking-wide
        text-[#292923]
      ">
        {formatPrice(product.price)}
      </span>

      {hasDiscount && (
        <span className="
          text-[11px]
          text-[#978A7D]
          line-through
          decoration-[#A99A88]
        ">
          {formatPrice(product.oldPrice!)}
        </span>
      )}
    </div>
  );
}

/* ============================================================
   07. PRODUCT RATING
   ============================================================ */

function ProductRating({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  if (product.reviews <= 0) return null;

  return (
    <div
      className={`
        flex shrink-0 items-center gap-1.5
        ${compact ? "text-[9px]" : "text-xs"}
        text-[#51463C]
      `}
    >
      <Star
        size={compact ? 10 : 12}
        fill="#B99A78"
        stroke="#B99A78"
      />

      <span>
        {product.rating.toFixed(1)}
      </span>

      {!compact && (
        <span className="text-[#978A7D]">
          ({product.reviews})
        </span>
      )}
    </div>
  );
}

/* ============================================================
   08. PRODUCT COLORS
   ============================================================ */

function ProductColors({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  if (!product.colors.length) return null;

  const visibleColors = product.colors.slice(
    0,
    compact ? 6 : 5
  );

  return (
    <div className="
      flex min-h-[17px]
      items-center gap-1.5
    ">
      {visibleColors.map((color) => (
        <span
          key={`${product.id}-${color.name}`}
          title={color.name}
          className={`
            rounded-full
            border border-black/10
            shadow-sm
            ${
              compact
                ? "h-4 w-4"
                : "h-3 w-3 sm:h-3.5 sm:w-3.5"
            }
          `}
          style={{
            backgroundColor: color.value,
          }}
        />
      ))}

      {!compact && product.colors.length > 5 && (
        <span className="
          text-[9px]
          text-[#938476]
        ">
          +{product.colors.length - 5}
        </span>
      )}
    </div>
  );
}

/* ============================================================
   09. IMAGE FALLBACK
   ============================================================ */

function ProductImageFallback() {
  return (
    <div
      className="
        absolute inset-0
        flex flex-col
        items-center justify-center
        gap-3
        bg-[#E6DED3]
      "
    >
      <span className="
        font-serif text-3xl
        tracking-[0.25em]
        text-[#75695C]
      ">
        TALA
      </span>

      <span className="
        text-[8px]
        uppercase tracking-[0.3em]
        text-[#998A79]
      ">
        Luxury fashion
      </span>
    </div>
  );
}

/* ============================================================
   10. PRODUCT IMAGE
   ============================================================ */

function ProductImage({
  product,
  index,
  favoriteButton,
  quickViewButton,
  reduceMotion,
}: ProductImageProps) {
  const [imageLoaded, setImageLoaded] =
    useState(false);

  const [imageFailed, setImageFailed] =
    useState(false);

  const image = product.image;

  const showImage =
    Boolean(image) && !imageFailed;

  return (
    <motion.div
      initial="rest"
      whileHover={
        reduceMotion ? undefined : "hover"
      }
      className="
        group/image
        relative
        aspect-[4/5]
        overflow-hidden
        bg-[#E6DED3]
      "
    >
      {/* Image loading background */}

      {showImage && (
        <div
          aria-hidden="true"
          className={`
            absolute inset-0 z-[1]
            bg-gradient-to-br
            from-[#EDE6DC]
            via-[#E4DACE]
            to-[#D8CCBD]
            transition-opacity duration-700
            ${
              imageLoaded
                ? "opacity-0"
                : "opacity-100"
            }
          `}
        />
      )}

      {/* Main product image */}

      {showImage ? (
        <motion.div
          variants={TALA_VARIANTS.productImage}
          className="absolute inset-0"
        >
          <Image
            src={image!}
            alt={product.name}
            fill
            priority={index < 2}
            quality={IMAGE_QUALITY}
            sizes={IMAGE_SIZES}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            className={`
              object-cover
              transition-opacity duration-700
              ${
                imageLoaded
                  ? "opacity-100"
                  : "opacity-0"
              }
            `}
          />
        </motion.div>
      ) : (
        <ProductImageFallback />
      )}

      {/* Product labels */}

      <ProductBadges product={product} />

      {/* Floating actions */}

      <div className="
        absolute right-3 top-3 z-20
        flex flex-col gap-2
      ">
        {favoriteButton}
        {quickViewButton}
      </div>

      {/* Image contrast */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute inset-0
          bg-gradient-to-t
          from-[#171713]/25
          via-transparent
          to-[#171713]/5
          opacity-60
          transition-opacity duration-500
          group-hover/image:opacity-100
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute bottom-0
          left-0 right-0
          h-20
          translate-y-3
          bg-gradient-to-t
          from-black/20 to-transparent
          opacity-0
          transition-all duration-500
          group-hover/image:translate-y-0
          group-hover/image:opacity-100
        "
      />
    </motion.div>
  );
}

/* ============================================================
   11. FAVORITE BUTTON
   ============================================================ */

function FavoriteButton({
  isFavorite,
  onClick,
}: {
  isFavorite: boolean;
  onClick: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={
        isFavorite
          ? "Remove from favorites"
          : "Add to favorites"
      }
      aria-pressed={isFavorite}
      whileHover={
        reduceMotion ? undefined : TALA_HOVER.subtle
      }
      whileTap={
        reduceMotion ? undefined : TALA_TAP.button
      }
      className={`
        flex h-9 w-9
        items-center justify-center
        rounded-full
        border shadow-sm
        backdrop-blur-xl
        transition-colors duration-300
        sm:h-10 sm:w-10
        ${
          isFavorite
            ? "border-[#D8ED83] bg-[#D8ED83] text-[#292923]"
            : "border-white/60 bg-[#F8F5EF]/90 text-[#40372F] hover:border-white hover:bg-white"
        }
      `}
    >
      <motion.span
        animate={
          isFavorite
            ? {
                scale: [1, 1.22, 1],
              }
            : {
                scale: 1,
              }
        }
        transition={{
          duration: reduceMotion ? 0 : 0.28,
        }}
      >
        <Heart
          size={16}
          strokeWidth={1.6}
          fill={
            isFavorite
              ? "currentColor"
              : "none"
          }
        />
      </motion.span>
    </motion.button>
  );
}

/* ============================================================
   12. QUICK VIEW BUTTON
   ============================================================ */

function QuickViewButton({
  productName,
  onClick,
}: {
  productName: string;
  onClick: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label={`Quick view ${productName}`}
      whileHover={
        reduceMotion ? undefined : TALA_HOVER.subtle
      }
      whileTap={
        reduceMotion ? undefined : TALA_TAP.button
      }
      className="
        flex h-9 w-9
        items-center justify-center
        rounded-full
        border border-white/60
        bg-[#F8F5EF]/90
        text-[#40372F]
        shadow-sm backdrop-blur-xl
        transition-colors duration-300
        hover:border-white
        hover:bg-white
        sm:h-10 sm:w-10
      "
    >
      <Search
        size={15}
        strokeWidth={1.6}
      />
    </motion.button>
  );
}

/* ============================================================
   13. PRODUCT IMAGE ACTIONS
   ============================================================ */

function useProductActions({
  product,
  isFavorite,
  onToggleFavorite,
  onQuickView,
}: {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (product: Product) => void;
}) {
  const favoriteButton = onToggleFavorite ? (
    <FavoriteButton
      isFavorite={isFavorite}
      onClick={() =>
        onToggleFavorite(product.id)
      }
    />
  ) : null;

  const quickViewButton = onQuickView ? (
    <QuickViewButton
      productName={product.name}
      onClick={() => onQuickView(product)}
    />
  ) : null;

  return {
    favoriteButton,
    quickViewButton,
  };
}

/* ============================================================
   14. ADD TO CART BUTTON
   ============================================================ */

function AddToCartButton({
  available,
  onClick,
  listMode = false,
}: {
  available: boolean;
  onClick: () => void;
  listMode?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!available}
      whileHover={
        available && !reduceMotion
          ? { y: -2 }
          : undefined
      }
      whileTap={
        available && !reduceMotion
          ? TALA_TAP.button
          : undefined
      }
      transition={TALA_TRANSITIONS.fast}
      className={`
        flex items-center justify-center
        gap-2
        font-semibold uppercase
        transition-colors duration-300
        disabled:cursor-not-allowed
        ${
          listMode
            ? "mt-6 h-12 w-fit gap-3 bg-[#292923] px-7 text-[9px] tracking-[0.2em] text-white hover:bg-[#49483B] disabled:bg-[#B7AEA3] disabled:text-white/80"
            : "mt-3.5 h-10 w-full border border-[#292923] bg-transparent text-[8px] tracking-[0.16em] text-[#292923] hover:bg-[#292923] hover:text-white disabled:border-[#D8D0C7] disabled:bg-transparent disabled:text-[#A99F94] disabled:hover:text-[#A99F94] sm:mt-4 sm:h-11 sm:text-[9px]"
        }
      `}
    >
      <ShoppingBag
        size={listMode ? 15 : 13}
        strokeWidth={1.6}
      />

      {available
        ? "Add to bag"
        : listMode
          ? "Unavailable"
          : "Sold out"}
    </motion.button>
  );
}

/* ============================================================
   15. PRODUCT ENTRANCE
   ============================================================ */

function ProductEntrance({
  children,
  index,
  reduceMotion,
  className,
}: {
  children: ReactNode;
  index: number;
  reduceMotion: boolean;
  className?: string;
}) {
  return (
    <motion.article
      initial={
        reduceMotion ? false : "hidden"
      }
      whileInView={
        reduceMotion ? undefined : "visible"
      }
      viewport={TALA_VIEWPORT}
      variants={TALA_VARIANTS.staggerItem}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        delay: reduceMotion
          ? 0
          : getTalaStaggerDelay(
              index,
              0.035,
              0.18
            ),
      }}
      className={className}
    >
      {children}
    </motion.article>
  );
}

/* ============================================================
   16. LIST PRODUCT LAYOUT
   ============================================================ */

function ProductListLayout({
  product,
  productUrl,
  imageContent,
  onAddToCart,
}: {
  product: Product;
  productUrl: string;
  imageContent: ReactNode;
  onAddToCart: () => void;
}) {
  return (
    <div className="
      grid min-w-0
      grid-cols-1 gap-5
      border-b border-[#A99A88]/35
      py-6
      sm:grid-cols-[220px_1fr]
      sm:gap-8
    ">
      <Link
        href={productUrl}
        className="
          block overflow-hidden
          focus-visible:outline-none
          focus-visible:ring-2
          focus-visible:ring-[#8D806C]
        "
      >
        {imageContent}
      </Link>

      <div className="
        flex flex-col
        justify-center py-1
      ">
        <span className="
          mb-2
          text-[9px]
          font-semibold
          uppercase tracking-[0.22em]
          text-[#8C7862]
        ">
          {product.category}
        </span>

        <Link
          href={productUrl}
          className="group/title w-fit"
        >
          <h3 className="
            font-serif text-2xl
            text-[#292923]
            transition-colors duration-300
            group-hover/title:text-[#82715F]
          ">
            {product.name}
          </h3>
        </Link>

        {product.subtitle && (
          <p className="
            mt-2
            text-sm leading-6
            text-[#81766A]
          ">
            {product.subtitle}
          </p>
        )}

        <div className="mt-3">
          <ProductRating product={product} />
        </div>

        {product.description && (
          <p className="
            mt-4 max-w-lg
            text-sm leading-7
            text-[#897B6D]
          ">
            {product.description}
          </p>
        )}

        <div className="mt-5">
          <ProductPrice product={product} />
        </div>

        <div className="
          mt-5 flex flex-wrap
          items-center gap-3
        ">
          <ProductColors
            product={product}
            compact
          />

          <span className="
            text-[10px]
            text-[#968779]
          ">
            {product.sizes.length} sizes
          </span>
        </div>

        <AddToCartButton
          available={product.isAvailable}
          onClick={onAddToCart}
          listMode
        />
      </div>
    </div>
  );
}

/* ============================================================
   17. GRID PRODUCT LAYOUT
   ============================================================ */

function ProductGridLayout({
  product,
  productUrl,
  imageContent,
  onAddToCart,
}: {
  product: Product;
  productUrl: string;
  imageContent: ReactNode;
  onAddToCart: () => void;
}) {
  return (
    <>
      <Link
        href={productUrl}
        className="
          block overflow-hidden
          outline-none
          focus-visible:ring-2
          focus-visible:ring-[#8D806C]
          focus-visible:ring-offset-4
        "
      >
        {imageContent}
      </Link>

      <div className="
        pt-3.5 sm:pt-4
      ">
        {/* Category and rating */}

        <div className="
          mb-2 flex
          items-center justify-between gap-2
        ">
          <span className="
            min-w-0 truncate
            text-[8px]
            font-semibold uppercase
            tracking-[0.2em]
            text-[#8C7862]
            sm:text-[9px]
          ">
            {product.category}
          </span>

          <ProductRating
            product={product}
            compact
          />
        </div>

        {/* Name and details link */}

        <div className="
          flex items-start
          justify-between gap-2
        ">
          <Link
            href={productUrl}
            className="min-w-0"
          >
            <h3 className="
              line-clamp-2
              font-serif
              text-[15px]
              leading-snug
              text-[#292923]
              transition-colors duration-300
              group-hover:text-[#82715F]
              sm:text-lg
            ">
              {product.name}
            </h3>
          </Link>

          <motion.div
            whileHover={{
              rotate: 5,
              y: -2,
            }}
            whileTap={{
              scale: 0.94,
            }}
            transition={TALA_TRANSITIONS.fast}
          >
            <Link
              href={productUrl}
              aria-label={`View ${product.name}`}
              className="
                mt-0.5
                flex h-7 w-7
                shrink-0
                items-center justify-center
                rounded-full
                border border-[#B8AA98]/50
                text-[#75695C]
                transition-colors duration-300
                hover:border-[#292923]
                hover:bg-[#292923]
                hover:text-white
              "
            >
              <ArrowUpRight
                size={13}
                strokeWidth={1.5}
              />
            </Link>
          </motion.div>
        </div>

        {/* Subtitle */}

        {product.subtitle && (
          <p className="
            mt-1 line-clamp-1
            text-[10px]
            text-[#968779]
            sm:text-xs
          ">
            {product.subtitle}
          </p>
        )}

        {/* Price */}

        <div className="mt-3">
          <ProductPrice product={product} />
        </div>

        {/* Colors */}

        <div className="mt-3">
          <ProductColors product={product} />
        </div>

        {/* Add to cart */}

        <AddToCartButton
          available={product.isAvailable}
          onClick={onAddToCart}
        />
      </div>
    </>
  );
}

/* ============================================================
   18. MAIN PRODUCT CARD
   ============================================================ */

export default function ProductCard({
  product,
  isFavorite = false,
  onToggleFavorite,
  onQuickView,
  onAddToCart,
  index = 0,
  viewMode = "grid",
}: ProductCardProps) {
  const reduceMotion = useReducedMotion();

  const productUrl = getProductUrl(product);

  /* ----------------------------------------------------------
     ACTIONS
     ---------------------------------------------------------- */

  const {
    favoriteButton,
    quickViewButton,
  } = useProductActions({
    product,
    isFavorite,
    onToggleFavorite,
    onQuickView,
  });

  /* ----------------------------------------------------------
     IMAGE
     ---------------------------------------------------------- */

  const imageContent = (
    <ProductImage
      product={product}
      index={index}
      favoriteButton={favoriteButton}
      quickViewButton={quickViewButton}
      reduceMotion={Boolean(reduceMotion)}
    />
  );

  /* ----------------------------------------------------------
     CART ACTION
     ---------------------------------------------------------- */

  const handleAddToCart = () => {
    if (!product.isAvailable) return;

    onAddToCart(product);
  };

  /* ----------------------------------------------------------
     LIST MODE
     ---------------------------------------------------------- */

  if (viewMode === "list") {
    return (
      <ProductEntrance
        index={index}
        reduceMotion={Boolean(reduceMotion)}
        className="group min-w-0"
      >
        <ProductListLayout
          product={product}
          productUrl={productUrl}
          imageContent={imageContent}
          onAddToCart={handleAddToCart}
        />
      </ProductEntrance>
    );
  }

  /* ----------------------------------------------------------
     GRID MODE
     ---------------------------------------------------------- */

  return (
    <ProductEntrance
      index={index}
      reduceMotion={Boolean(reduceMotion)}
      className="group min-w-0"
    >
      <ProductGridLayout
        product={product}
        productUrl={productUrl}
        imageContent={imageContent}
        onAddToCart={handleAddToCart}
      />
    </ProductEntrance>
  );
}
