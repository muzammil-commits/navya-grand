import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return new NextResponse("Invalid media ID", { status: 400 });
    }

    const asset = await prisma.mediaAsset.findUnique({
      where: { id: numericId },
      select: { mimeType: true, dataBytes: true, filename: true },
    });

    if (!asset || !asset.dataBytes) {
      return new NextResponse("Image not found", { status: 404 });
    }

    return new NextResponse(new Uint8Array(asset.dataBytes), {
      status: 200,
      headers: {
        "Content-Type": asset.mimeType || "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Disposition": `inline; filename="${asset.filename}"`,
      },
    });
  } catch (error) {
    console.error("GET /api/media/[id] error:", error);
    return new NextResponse("Failed to load image", { status: 500 });
  }
}
