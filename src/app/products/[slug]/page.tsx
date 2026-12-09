import { notFound } from "next/navigation";
import ProductDetails from "./product-details";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Product = {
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

type ProductColorImage = {
  id: string;
  product_id: string;
  color: string;
  image_url: string;
  sort_order: number;
};

const SIZE_ORDER = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "XXXL",
  "3XL",
  "4XL",
  "5XL",
  "ONE SIZE",
];

function sortVariants<T extends { size: string | null }>(variants: T[]): T[] {
  return [...variants].sort((a, b) => {
    const sizeA = (a.size || "").trim().toUpperCase();
    const sizeB = (b.size || "").trim().toUpperCase();

    const indexA = SIZE_ORDER.indexOf(sizeA);
    const indexB = SIZE_ORDER.indexOf(sizeB);

    if (indexA !== -1 && indexB !== -1) {
      return indexA - indexB;
    }

    if (indexA !== -1) return -1;
    if (indexB !== -1) return 1;

    return sizeA.localeCompare(sizeB, undefined, {
      numeric: true,
      sensitivity: "base",
    });
  });
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getProduct(identifier: string) {
  const supabase = await createClient();

  const { data: slugProduct, error: slugError } = await supabase
    .from("products")
    .select(
      "id, name, slug, description, price, compare_at_price, main_image, images"
    )
    .eq("slug", identifier)
    .eq("status", "published")
    .maybeSingle();

  if (slugError) {
    console.error("TALA product slug query error:", slugError);
    throw new Error("Could not load product.");
  }

  let product = slugProduct;

  if (!product && UUID_REGEX.test(identifier)) {
    const { data: idProduct, error: idError } = await supabase
      .from("products")
      .select(
        "id, name, slug, description, price, compare_at_price, main_image, images"
      )
      .eq("id", identifier)
      .eq("status", "published")
      .maybeSingle();

    if (idError) {
      console.error("TALA product ID query error:", idError);
      throw new Error("Could not load product.");
    }

    product = idProduct;
  }

  if (!product) {
    return null;
  }

  const { data: variants, error: variantsError } = await supabase
    .from("product_variants")
    .select(
      "id, size, color, color_code, stock_quantity, price_override, image_url, is_active"
    )
    .eq("product_id", product.id)
    .eq("is_active", true);

  if (variantsError) {
    console.error("TALA variants query error:", variantsError);
    throw new Error("Could not load product options.");
  }

  const { data: colorImages, error: colorImagesError } = await supabase
    .from("product_color_images")
    .select("id, product_id, color, image_url, sort_order")
    .eq("product_id", product.id)
    .order("sort_order", { ascending: true });

  if (colorImagesError) {
    console.error("TALA color images query error:", colorImagesError);
  }

  return {
    product: product as Product,
    variants: sortVariants((variants ?? []) as Variant[]),
    colorImages: (colorImages ?? []) as ProductColorImage[],
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const result = await getProduct(slug);

  if (!result) {
    notFound();
  }

  const { product, variants, colorImages } = result;

  const images = [
    product.main_image,
    ...(product.images ?? []),
  ].filter(
    (image): image is string =>
      typeof image === "string" && image.trim().length > 0
  );

  return (
    <ProductDetails
      product={product}
      variants={variants}
      images={[...new Set(images)]}
      colorImages={colorImages}
    />
  );
}
