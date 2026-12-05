import { NextRequest, NextResponse } from "next/server";
import { getPublishedCategories, getPublishedProducts } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ sub: string }> }
) {
  try {
    const { sub } = await context.params;
    if (sub === "categories") {
      const categories = await getPublishedCategories();
      return NextResponse.json({ categories });
    }
    if (sub === "items") {
      const items = await getPublishedProducts(false);
      return NextResponse.json({ items });
    }
    return NextResponse.json({ error: "Unknown menu endpoint." }, { status: 404 });
  } catch (error) {
    console.error("GET /api/public/menu/[sub] error:", error);
    return NextResponse.json(
      { error: "Failed to load menu data." },
      { status: 500 }
    );
  }
}
