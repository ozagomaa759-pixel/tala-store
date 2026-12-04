
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_INPUT_PIXELS = 50_000_000;
const MAX_OUTPUT_DIMENSION = 2400;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

function errorResponse(message: string, status = 400) {
  return NextResponse.json(
    { success: false, error: message },
    {
      status,
      headers: { "Cache-Control": "no-store, max-age=0" },
    }
  );
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin();

    if (!auth.authorized) {
      return errorResponse("Unauthorized", 401);
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return errorResponse("Image file is required.");
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return errorResponse("Image must be between 1 byte and 5 MB.");
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return errorResponse(
        "Only JPG, PNG, WEBP and AVIF images are allowed."
      );
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());

    const image = sharp(inputBuffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    });

    const metadata = await image.metadata();

    if (
      !metadata.format ||
      !["jpeg", "png", "webp", "avif"].includes(metadata.format)
    ) {
      return errorResponse("Invalid or unsupported image file.");
    }

    if (!metadata.width || !metadata.height) {
      return errorResponse("Could not read image dimensions.");
    }

    if (
      metadata.width * metadata.height > MAX_INPUT_PIXELS
    ) {
      return errorResponse("Image dimensions are too large.");
    }

    const optimizedBuffer = await sharp(inputBuffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: MAX_OUTPUT_DIMENSION,
        height: MAX_OUTPUT_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({
        quality: 82,
        effort: 4,
      })
      .toBuffer();

    if (!optimizedBuffer.length) {
      return errorResponse("Image optimization failed.", 500);
    }

    const db = createAdminClient();

    const fileName = `${crypto.randomUUID()}.webp`;
    const filePath = `categories/${fileName}`;

    const { data, error } = await db.storage
      .from("products")
      .upload(filePath, optimizedBuffer, {
        contentType: "image/webp",
        cacheControl: "31536000",
        upsert: false,
      });

    if (error) {
      console.error("Category image upload error:", error);
      return errorResponse("Could not upload optimized image.", 500);
    }

    const { data: publicUrlData } = db.storage
      .from("products")
      .getPublicUrl(data.path);

    return NextResponse.json(
      {
        success: true,
        path: data.path,
        url: publicUrlData.publicUrl,
        originalSize: file.size,
        optimizedSize: optimizedBuffer.length,
        width: metadata.width,
        height: metadata.height,
        format: "webp",
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    console.error("Category image processing error:", error);

    return errorResponse(
      error instanceof Error
        ? error.message
        : "Category image processing failed.",
      500
    );
  }
}
