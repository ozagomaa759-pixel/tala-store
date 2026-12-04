
import { NextResponse } from "next/server";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { TALA_CACHE_TAGS } from "@/lib/tala-cache";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type PublicCatalog = {
  products: Array<Record<string, unknown>>;
  categories: Array<Record<string, unknown>>;
};

function createPublicClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase configuration is missing.");
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Cache only public product and category information.
 * Inventory and variant stock are deliberately excluded.
 */
const getCachedPublicCatalog = unstable_cache(
  async (): Promise<PublicCatalog> => {
    const supabase = createPublicClient();

    const [
      { data: products, error: productsError },
      { data: categories, error: categoriesError },
    ] = await Promise.all([
      supabase
        .from("products")
        .select(
          "id, category_id, name, slug, description, price, compare_at_price, main_image, images, is_featured, is_best_seller, is_new_arrival, sort_order, created_at"
        )
        .eq("status", "published")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),

      supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true),
    ]);

    if (productsError) {
      console.error("TALA cached products query:", productsError);
      throw new Error("Could not load published products.");
    }

    if (categoriesError) {
      console.error("TALA cached categories query:", categoriesError);
      throw new Error("Could not load product categories.");
    }

    return {
      products: products ?? [],
      categories: categories ?? [],
    };
  },
  ["tala-public-catalog-v1"],
  {
    revalidate: 60,
    tags: [
      TALA_CACHE_TAGS.products,
      TALA_CACHE_TAGS.categories,
      TALA_CACHE_TAGS.collections,
      TALA_CACHE_TAGS.homepage,
      TALA_CACHE_TAGS.storefront,
    ],
  }
);

export async function GET() {
  try {
    const catalog = await getCachedPublicCatalog();

    // Always read variants and stock directly.
    const supabase = createPublicClient();

    const productIds = catalog.products.map(
      (product) => product.id as string
    );

    let variants: Array<{
      id: string;
      product_id: string;
      size: string | null;
      color: string | null;
      color_code: string | null;
      stock_quantity: number;
      price_override: number | null;
      is_active: boolean;
    }> = [];

    if (productIds.length > 0) {
      const { data, error } = await supabase
        .from("product_variants")
        .select(
          "id, product_id, size, color, color_code, stock_quantity, price_override, is_active"
        )
        .in("product_id", productIds)
        .eq("is_active", true);

      if (error) {
        console.error("TALA live variants query:", error);

        return NextResponse.json(
          {
            success: false,
            message: "Could not load product sizes, colors, and stock.",
          },
          { status: 500 }
        );
      }

      variants = data ?? [];
    }

    return NextResponse.json(
      {
        success: true,
        products: catalog.products,
        categories: catalog.categories,
        variants,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public products API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.",
      },
      { status: 500 }
    );
  }
}
