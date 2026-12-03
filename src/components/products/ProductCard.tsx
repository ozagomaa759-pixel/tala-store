
"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Heart,
  Search,
  ShoppingBag,
  Star,
  ArrowUpRight,
} from "lucide-react";

import type { Product } from "@/data/products";

type ProductCardProps = {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  onQuickView?: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  index?: number;
  viewMode?: "grid" | "list";
};

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-EG", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(price);

function ProductBadges({ product }: { product: Product }) {
  const discount =
    product.oldPrice && product.oldPrice > product.price
      ? Math.round(
          ((product.oldPrice - product.price) / product.oldPrice) * 100
        )
      : 0;

  return (
    <div className="absolute left-3 top-3 z-10 flex max-w-[75%] flex-wrap items-start gap-1.5">
      {product.isNew && (
        <span className="rounded-full border border-white/30 bg-[#F4F0E9]/95 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-[#40372F] shadow-sm backdrop-blur-md">
          New arrival
        </span>
      )}

      {!product.isNew && product.isBestSeller && (
        <span className="rounded-full border border-white/15 bg-[#292923]/95 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-white shadow-sm backdrop-blur-md">
          Best seller
        </span>
      )}

      {discount > 0 && (
        <span className="rounded-full bg-[#D8ED83] px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#292923] shadow-sm">
          -{discount}%
        </span>
      )}

      {!product.isAvailable && (
        <span className="rounded-full bg-[#292923]/95 px-3 py-1.5 text-[8px] font-semibold uppercase tracking-[0.16em] text-white shadow-sm">
          Sold out
        </span>
      )}
    </div>
  );
}

function ProductPrice({ product }: { product: Product }) {
  const hasDiscount =
    Boolean(product.oldPrice) &&
    Number(product.oldPrice) > product.price;

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <span className="text-[13px] font-semibold tracking-wide text-[#292923]">
        {formatPrice(product.price)}
      </span>

      {hasDiscount && (
        <span className="text-[11px] text-[#978A7D] line-through decoration-[#A99A88]">
          {formatPrice(product.oldPrice!)}
        </span>
      )}
    </div>
  );
}

function ProductImage({
  product,
  index,
  favoriteButton,
  quickViewButton,
}: {
  product: Product;
  index: number;
  favoriteButton: React.ReactNode;
  quickViewButton: React.ReactNode;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const image = product.image;

  return (
    <div className="group/image relative aspect-[4/5] overflow-hidden bg-[#E6DED3]">
      {image && !imageFailed ? (
        <>
          <div
            aria-hidden="true"
            className={`absolute inset-0 z-[1] bg-gradient-to-br from-[#EDE6DC] via-[#E4DACE] to-[#D8CCBD] transition-opacity duration-700 ${
              imageLoaded ? "opacity-0" : "opacity-100"
            }`}
          />

          <Image
            src={image}
            alt={product.name}
            fill
            priority={index < 2}
            quality={82}
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, (max-width: 1500px) 30vw, 420px"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            className={`object-cover transition-[opacity,transform] duration-700 ease-out group-hover/image:scale-[1.045] ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        </>
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#E6DED3]">
          <span className="font-serif text-3xl tracking-[0.25em] text-[#75695C]">
            TALA
          </span>
          <span className="text-[8px] uppercase tracking-[0.3em] text-[#998A79]">
            Luxury fashion
          </span>
        </div>
      )}

      <ProductBadges product={product} />

      <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
        {favoriteButton}
        {quickViewButton}
      </div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#171713]/25 via-transparent to-[#171713]/5 opacity-60 transition-opacity duration-500 group-hover/image:opacity-100" />

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-20 translate-y-3 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-all duration-500 group-hover/image:translate-y-0 group-hover/image:opacity-100" />
    </div>
  );
}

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

  const productUrl = `/products/${encodeURIComponent(
    product.slug || product.id
  )}`;

  const favoriteButton = onToggleFavorite ? (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onToggleFavorite(product.id);
      }}
      aria-label={
        isFavorite ? "Remove from favorites" : "Add to favorites"
      }
      aria-pressed={isFavorite}
      className={`flex h-9 w-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 sm:h-10 sm:w-10 ${
        isFavorite
          ? "border-[#D8ED83] bg-[#D8ED83] text-[#292923]"
          : "border-white/60 bg-[#F8F5EF]/90 text-[#40372F] hover:border-white hover:bg-white"
      }`}
    >
      <Heart
        size={16}
        strokeWidth={1.6}
        fill={isFavorite ? "currentColor" : "none"}
      />
    </button>
  ) : null;

  const quickViewButton = onQuickView ? (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onQuickView(product);
      }}
      aria-label={`Quick view ${product.name}`}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-[#F8F5EF]/90 text-[#40372F] shadow-sm backdrop-blur-xl transition-all duration-300 hover:scale-105 hover:bg-white active:scale-95 sm:h-10 sm:w-10"
    >
      <Search size={15} strokeWidth={1.6} />
    </button>
  ) : null;

  const imageContent = (
    <ProductImage
      product={product}
      index={index}
      favoriteButton={favoriteButton}
      quickViewButton={quickViewButton}
    />
  );

  if (viewMode === "list") {
    return (
      <motion.article
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{
          duration: 0.4,
          delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.18),
        }}
        className="grid min-w-0 grid-cols-1 gap-5 border-b border-[#A99A88]/35 py-6 sm:grid-cols-[220px_1fr] sm:gap-8"
      >
        <Link href={productUrl} className="block overflow-hidden">
          {imageContent}
        </Link>

        <div className="flex flex-col justify-center py-1">
          <span className="mb-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8C7862]">
            {product.category}
          </span>

          <Link href={productUrl} className="group/title w-fit">
            <h3 className="font-serif text-2xl text-[#292923] transition-colors duration-300 group-hover/title:text-[#82715F]">
              {product.name}
            </h3>
          </Link>

          {product.subtitle && (
            <p className="mt-2 text-sm leading-6 text-[#81766A]">
              {product.subtitle}
            </p>
          )}

          {product.reviews > 0 && (
            <div className="mt-3 flex items-center gap-1.5">
              <Star size={12} fill="#B99A78" stroke="#B99A78" />
              <span className="text-xs text-[#51463C]">
                {product.rating.toFixed(1)} ({product.reviews})
              </span>
            </div>
          )}

          {product.description && (
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#897B6D]">
              {product.description}
            </p>
          )}

          <div className="mt-5">
            <ProductPrice product={product} />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {product.colors.slice(0, 6).map((color) => (
              <span
                key={`${product.id}-${color.name}`}
                title={color.name}
                className="h-4 w-4 rounded-full border border-black/10 shadow-sm"
                style={{ backgroundColor: color.value }}
              />
            ))}

            <span className="text-[10px] text-[#968779]">
              {product.sizes.length} sizes
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAddToCart(product)}
            disabled={!product.isAvailable}
            className="mt-6 flex h-12 w-fit items-center justify-center gap-3 bg-[#292923] px-7 text-[9px] font-semibold uppercase tracking-[0.2em] text-white transition-all duration-300 hover:bg-[#49483B] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#B7AEA3] disabled:text-white/80"
          >
            <ShoppingBag size={15} strokeWidth={1.6} />
            {product.isAvailable ? "Add to bag" : "Unavailable"}
          </button>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: 0.4,
        delay: reduceMotion ? 0 : Math.min(index * 0.035, 0.18),
      }}
      className="group min-w-0"
    >
      <Link
        href={productUrl}
        className="block overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-[#8D806C] focus-visible:ring-offset-4"
      >
        {imageContent}
      </Link>

      <div className="pt-3.5 sm:pt-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[8px] font-semibold uppercase tracking-[0.2em] text-[#8C7862] sm:text-[9px]">
            {product.category}
          </span>

          {product.reviews > 0 && (
            <span className="flex shrink-0 items-center gap-1 text-[9px] text-[#8E8072] sm:text-[10px]">
              <Star size={10} fill="#B99A78" stroke="#B99A78" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <div className="flex items-start justify-between gap-2">
          <Link href={productUrl} className="min-w-0">
            <h3 className="line-clamp-2 font-serif text-[15px] leading-snug text-[#292923] transition-colors duration-300 group-hover:text-[#82715F] sm:text-lg">
              {product.name}
            </h3>
          </Link>

          <Link
            href={productUrl}
            aria-label={`View ${product.name}`}
            className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#B8AA98]/50 text-[#75695C] transition-all duration-300 hover:border-[#292923] hover:bg-[#292923] hover:text-white"
          >
            <ArrowUpRight size={13} strokeWidth={1.5} />
          </Link>
        </div>

        {product.subtitle && (
          <p className="mt-1 line-clamp-1 text-[10px] text-[#968779] sm:text-xs">
            {product.subtitle}
          </p>
        )}

        <div className="mt-3">
          <ProductPrice product={product} />
        </div>

        {product.colors.length > 0 && (
          <div className="mt-3 flex min-h-[17px] items-center gap-1.5">
            {product.colors.slice(0, 5).map((color) => (
              <span
                key={`${product.id}-${color.name}`}
                title={color.name}
                className="h-3 w-3 rounded-full border border-black/10 shadow-sm transition-transform duration-300 hover:scale-125 sm:h-3.5 sm:w-3.5"
                style={{ backgroundColor: color.value }}
              />
            ))}

            {product.colors.length > 5 && (
              <span className="text-[9px] text-[#938476]">
                +{product.colors.length - 5}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => onAddToCart(product)}
          disabled={!product.isAvailable}
          className="mt-3.5 flex h-10 w-full items-center justify-center gap-2 border border-[#292923] bg-transparent text-[8px] font-semibold uppercase tracking-[0.16em] text-[#292923] transition-all duration-300 hover:bg-[#292923] hover:text-white active:scale-[0.98] disabled:cursor-not-allowed disabled:border-[#D8D0C7] disabled:bg-transparent disabled:text-[#A99F94] disabled:hover:text-[#A99F94] sm:mt-4 sm:h-11 sm:text-[9px]"
        >
          <ShoppingBag size={13} strokeWidth={1.6} />
          {product.isAvailable ? "Add to bag" : "Sold out"}
        </button>
      </div>
    </motion.article>
  );
}
