
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";
import sharp from "sharp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 256 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpeg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "heif",
} as const;

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { success: false, error: message, message },
    {
      status,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}

function isValidProductId(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET() {
  return NextResponse.json(
    { success: true, message: "TALA Upload API is running" },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized || !auth.supabase) {
      return errorResponse("Unauthorized.", 401);
    }

    const contentLength = Number(request.headers.get("content-length") || 0);

    if (contentLength > 0 && contentLength > MAX_REQUEST_SIZE) {
      return errorResponse("The upload request is too large.", 413);
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const productId = formData.get("productId");

    if (!(file instanceof File)) {
      return errorResponse("Image file is required.", 400);
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return errorResponse("Image must be between 1 byte and 5 MB.", 400);
    }

    if (typeof productId !== "string" || !isValidProductId(productId)) {
      return errorResponse("A valid product ID is required.", 400);
    }

    const expectedFormat =
      ALLOWED_TYPES[file.type as keyof typeof ALLOWED_TYPES];

    if (!expectedFormat) {
      return errorResponse(
        "Only JPG, PNG, WEBP and AVIF images are allowed.",
        400
      );
    }

    const { data: product, error: productError } = await auth.supabase
      .from("products")
      .select("id")
      .eq("id", productId)
      .maybeSingle();

    if (productError) {
      console.error("TALA product lookup error:", productError.message);
      return errorResponse("Could not verify the product.", 500);
    }

    if (!product) {
      return errorResponse("Product not found.", 404);
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    let metadata;

    try {
      metadata = await sharp(inputBuffer, {
        limitInputPixels: 40_000_000,
        failOn: "error",
      }).metadata();
    } catch {
      return errorResponse("The uploaded file is not a valid image.", 400);
    }

    if (
      metadata.format !== expectedFormat ||
      !metadata.width ||
      !metadata.height ||
      metadata.width > 10000 ||
      metadata.height > 10000
    ) {
      return errorResponse("Invalid image format or dimensions.", 400);
    }

    let optimizedBuffer: Buffer;

    try {
      optimizedBuffer = await sharp(inputBuffer, {
        limitInputPixels: 40_000_000,
        failOn: "error",
      })
        .rotate()
        .resize({
          width: 2400,
          height: 2400,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({
          quality: 82,
          effort: 4,
        })
        .toBuffer();
    } catch (error) {
      console.error("TALA image optimization error:", error);
      return errorResponse("Could not process this image.", 400);
    }

    const db = auth.supabase;
    const fileName = `${crypto.randomUUID()}.webp`;
    const filePath = `${productId}/${fileName}`;

    const { data, error } = await db.storage
      .from("products")
      .upload(filePath, optimizedBuffer, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      console.error("TALA storage upload error:", error.message);
      return errorResponse("Could not upload image. Please try again.", 500);
    }

    const { data: publicUrlData } = db.storage
      .from("products")
      .getPublicUrl(data.path);

    if (!publicUrlData.publicUrl) {
      return errorResponse(
        "Image uploaded, but its public URL could not be generated.",
        500
      );
    }

    return NextResponse.json(
      {
        success: true,
        path: data.path,
        url: publicUrlData.publicUrl,
        format: "webp",
        size: optimizedBuffer.length,
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("TALA upload error:", error);
    return errorResponse("Image upload failed. Please try again.", 500);
  }
}
