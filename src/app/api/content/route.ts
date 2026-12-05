import { NextResponse } from "next/server";
import { getPublishedSiteContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getPublishedSiteContent();
    return NextResponse.json(content);
  } catch (error) {
    console.error("GET /api/content error:", error);
    return NextResponse.json(
      { error: "Failed to load site content." },
      { status: 500 }
    );
  }
}
