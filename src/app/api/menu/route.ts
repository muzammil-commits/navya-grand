import { NextResponse } from "next/server";
import { getPublishedCategories, getPublishedProducts } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products] = await Promise.all([
      getPublishedCategories(),
      getPublishedProducts(false),
    ]);
    return NextResponse.json({ categories, products });
  } catch (error) {
    console.error("GET /api/menu error:", error);
    return NextResponse.json(
      { error: "Failed to load menu." },
      { status: 500 }
    );
  }
}
