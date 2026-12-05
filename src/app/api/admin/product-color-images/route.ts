
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorResponse(error: string, status = 400) {
  return NextResponse.json(
    { success: false, error },
    {
      status,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}

function validImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

async function getAdminDb() {
  const auth = await requireAdmin();

  if (!auth.authorized) return null;

  return createAdminClient();
}

export async function GET(request: NextRequest) {
  try {
    const db = await getAdminDb();

    if (!db) return errorResponse("Unauthorized", 401);

    const productId = request.nextUrl.searchParams.get("product_id");

    if (!productId || !UUID_REGEX.test(productId)) {
      return errorResponse("A valid product ID is required.");
    }

    const { data, error } = await db
      .from("product_color_images")
      .select("id, product_id, color, image_url, sort_order")
      .eq("product_id", productId)
      .order("sort_order", { ascending: true });

    if (error) {
      console.error("TALA color images GET error:", error);
      return errorResponse("Could not load color images.", 500);
    }

    return NextResponse.json(
      { success: true, images: data ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("TALA color images GET error:", error);
    return errorResponse("Could not load color images.", 500);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const db = await getAdminDb();

    if (!db) return errorResponse("Unauthorized", 401);

    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      typeof body.product_id !== "string" ||
      !UUID_REGEX.test(body.product_id)
    ) {
      return errorResponse("A valid product ID is required.");
    }

    if (
      typeof body.color !== "string" ||
      !body.color.trim() ||
      body.color.trim().length > 80
    ) {
      return errorResponse("A valid color name is required.");
    }

    if (!Array.isArray(body.images) || body.images.length > 15) {
      return errorResponse("Provide up to 15 images for this color.");
    }

    const images: {
      product_id: string;
      color: string;
      image_url: string;
      sort_order: number;
    }[] = [];

    for (let index = 0; index < body.images.length; index++) {
      const item = body.images[index];

      if (!item || !validImageUrl(item.image_url)) {
        return errorResponse(`Invalid image URL at position ${index + 1}.`);
      }

      images.push({
        product_id: body.product_id,
        color: body.color.trim(),
        image_url: item.image_url.trim(),
        sort_order: index,
      });
    }

    const { data: product, error: productError } = await db
      .from("products")
      .select("id")
      .eq("id", body.product_id)
      .maybeSingle();

    if (productError) {
      console.error("TALA color images product check:", productError);
      return errorResponse("Could not verify the product.", 500);
    }

    if (!product) {
      return errorResponse("Product not found.", 404);
    }

    const { error: deleteError } = await db
      .from("product_color_images")
      .delete()
      .eq("product_id", body.product_id)
      .eq("color", body.color.trim());

    if (deleteError) {
      console.error("TALA color images delete error:", deleteError);
      return errorResponse("Could not update the color images.", 500);
    }

    if (images.length > 0) {
      const { error: insertError } = await db
        .from("product_color_images")
        .insert(images);

      if (insertError) {
        console.error("TALA color images insert error:", insertError);
        return errorResponse("Could not save the new color images.", 500);
      }
    }

    const { data: savedImages, error: readError } = await db
      .from("product_color_images")
      .select("id, product_id, color, image_url, sort_order")
      .eq("product_id", body.product_id)
      .eq("color", body.color.trim())
      .order("sort_order", { ascending: true });

    if (readError) {
      console.error("TALA color images verification error:", readError);
      return errorResponse("Images were saved but could not be verified.", 500);
    }

    return NextResponse.json(
      { success: true, images: savedImages ?? [] },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("TALA color images PUT error:", error);
    return errorResponse("Could not save color images.", 500);
  }
}
