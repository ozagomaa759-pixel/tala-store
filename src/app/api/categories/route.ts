
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return NextResponse.json(
        { success: false, error: "Supabase configuration is missing." },
        { status: 500 }
      );
    }

    const supabase = createClient(
      supabaseUrl,
      supabaseAnonKey
    );

    const requestedSlug = request.nextUrl.searchParams.get("slug")?.trim().toLowerCase();

    let query = supabase
      .from("categories")
      .select(`
        id,
        name,
        slug,
        description,
        image_url,
        mobile_image_url,
        subtitle,
        headline,
        button_text,
        button_link,
        overlay_opacity,
        show_on_homepage,
        is_active,
        sort_order
      `)
      .eq("is_active", true);

    // Collection pages can load their own active category
    // even when that category is hidden from the homepage.
    if (requestedSlug) {
      if (!["sets", "jackets"].includes(requestedSlug)) {
        return NextResponse.json(
          { success: false, error: "Invalid category slug." },
          { status: 400 }
        );
      }

      query = query.eq("slug", requestedSlug);
    } else {
      // Keep the homepage behavior unchanged.
      query = query.eq("show_on_homepage", true);
    }

    const { data, error } = await query.order(
      "sort_order",
      { ascending: true }
    );

    if (error) {
      console.error("Public categories API error:", error);

      return NextResponse.json(
        { success: false, error: "Failed to load categories." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        categories: data ?? [],
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Categories API error:", error);

    return NextResponse.json(
      { success: false, error: "Something went wrong." },
      { status: 500 }
    );
  }
}
