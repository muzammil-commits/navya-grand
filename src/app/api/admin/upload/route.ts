import { NextRequest, NextResponse } from "next/server";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { uploadImageAsset } from "@/lib/storage";

export async function POST(req: NextRequest) {
  const auth = await requireAdmin("media.upload");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const altText = formData.get("altText");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }

    const asset = await uploadImageAsset({
      file,
      altText: typeof altText === "string" ? altText : undefined,
      uploadedById: auth.admin.userId,
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPLOAD",
      module: "media_asset",
      recordId: asset.id,
      updatedValues: { url: asset.url, provider: asset.provider, sizeBytes: asset.sizeBytes },
    });

    return NextResponse.json({ imageUrl: asset.url, asset }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to upload image.";
    const status = msg.includes("allowed") || msg.includes("5 MB") ? 400 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}
