import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "./prisma";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB (safe for Vercel serverless body limit)
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export type StorageProvider = "local" | "cloudinary" | "s3" | "vercel_blob" | "mysql";

function isRealEnvValue(val?: string): val is string {
  return Boolean(
    val &&
      val.trim().length > 0 &&
      !val.includes("replace-with-") &&
      !val.includes("replace-only-")
  );
}

export function getStorageProvider(): StorageProvider {
  const p = (process.env.IMAGE_STORAGE_PROVIDER || "local").toLowerCase();
  if (
    p === "cloudinary" &&
    isRealEnvValue(process.env.IMAGE_STORAGE_BUCKET) &&
    isRealEnvValue(process.env.IMAGE_STORAGE_ACCESS_KEY) &&
    isRealEnvValue(process.env.IMAGE_STORAGE_SECRET_KEY)
  ) {
    return "cloudinary";
  }
  if (
    p === "vercel_blob" &&
    (isRealEnvValue(process.env.IMAGE_STORAGE_ACCESS_KEY) ||
      isRealEnvValue(process.env.BLOB_READ_WRITE_TOKEN))
  ) {
    return "vercel_blob";
  }
  if (process.env.VERCEL) {
    return "mysql";
  }
  return "local";
}

export function validateImageFile(
  file: File
): { ok: true; ext: string } | { ok: false; error: string } {
  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return { ok: false, error: "Only JPG, PNG, WebP, and AVIF images are allowed." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Image size must be 4 MB or smaller." };
  }
  return { ok: true, ext };
}

async function uploadToCloudinary(buffer: Buffer, filename: string, mimeType: string) {
  const cloudName = process.env.IMAGE_STORAGE_BUCKET!;
  const apiKey = process.env.IMAGE_STORAGE_ACCESS_KEY!;
  const apiSecret = process.env.IMAGE_STORAGE_SECRET_KEY!;
  const timestamp = Math.floor(Date.now() / 1000);
  const publicId = `navya-grand/${filename.replace(/\.[^.]+$/, "")}`;
  const sigBase = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash("sha1").update(sigBase).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(buffer)], { type: mimeType }), filename);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("public_id", publicId);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }
  return {
    url: String(data.secure_url),
    storageKey: String(data.public_id),
  };
}

async function uploadToVercelBlob(buffer: Buffer, filename: string, mimeType: string) {
  const token =
    (isRealEnvValue(process.env.IMAGE_STORAGE_ACCESS_KEY) &&
      process.env.IMAGE_STORAGE_ACCESS_KEY) ||
    process.env.BLOB_READ_WRITE_TOKEN!;
  const res = await fetch(`https://blob.vercel-storage.com/navya-grand/${filename}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": mimeType,
      "x-content-type": mimeType,
    },
    body: new Uint8Array(buffer),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data?.error?.message || "Vercel Blob upload failed.");
  }
  return {
    url: String(data.url),
    storageKey: String(data.pathname || filename),
  };
}

export async function uploadImageAsset(params: {
  file: File;
  altText?: string;
  uploadedById?: number | null;
}) {
  const check = validateImageFile(params.file);
  if (!check.ok) {
    throw new Error(check.error);
  }

  const buffer = Buffer.from(await params.file.arrayBuffer());
  const safeBase =
    params.file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) || "asset";

  const filename = `ng-${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}${check.ext}`;
  const provider = getStorageProvider();

  let url = "";
  let storageKey = filename;
  let storeInDb = false;

  if (provider === "cloudinary") {
    const out = await uploadToCloudinary(buffer, filename, params.file.type);
    url = out.url;
    storageKey = out.storageKey;
  } else if (provider === "vercel_blob") {
    const out = await uploadToVercelBlob(buffer, filename, params.file.type);
    url = out.url;
    storageKey = out.storageKey;
  } else if (provider === "local") {
    try {
      const uploadDir = path.join(process.cwd(), "public", "uploads");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const targetPath = path.join(uploadDir, filename);
      fs.writeFileSync(targetPath, buffer);
      url = `/uploads/${filename}`;
      storageKey = `public/uploads/${filename}`;
    } catch {
      // Fallback to MySQL blob if filesystem is read-only
      storeInDb = true;
    }
  } else {
    storeInDb = true;
  }

  if (storeInDb || provider === "mysql") {
    const created = await prisma.mediaAsset.create({
      data: {
        filename,
        originalName: params.file.name.slice(0, 255),
        url: "/api/media/pending",
        mimeType: params.file.type,
        sizeBytes: buffer.length,
        provider: "mysql",
        storageKey: filename,
        altText: params.altText?.slice(0, 255) || safeBase,
        dataBytes: buffer,
        uploadedById: params.uploadedById ?? null,
      },
    });
    const finalUrl = `/api/media/${created.id}`;
    return prisma.mediaAsset.update({
      where: { id: created.id },
      data: { url: finalUrl },
      select: {
        id: true,
        filename: true,
        originalName: true,
        url: true,
        mimeType: true,
        sizeBytes: true,
        provider: true,
        storageKey: true,
        altText: true,
        createdAt: true,
      },
    });
  }

  return prisma.mediaAsset.create({
    data: {
      filename,
      originalName: params.file.name.slice(0, 255),
      url,
      mimeType: params.file.type,
      sizeBytes: buffer.length,
      provider,
      storageKey,
      altText: params.altText?.slice(0, 255) || safeBase,
      uploadedById: params.uploadedById ?? null,
    },
    select: {
      id: true,
      filename: true,
      originalName: true,
      url: true,
      mimeType: true,
      sizeBytes: true,
      provider: true,
      storageKey: true,
      altText: true,
      createdAt: true,
    },
  });
}

export async function isImageUrlInUse(url: string): Promise<boolean> {
  const [
    menuCount,
    galleryCount,
    heroCount,
    serviceCount,
    hygieneCount,
    banquetHallCount,
    banquetPkgCount,
  ] = await Promise.all([
    prisma.menuItem.count({ where: { imageUrl: url } }),
    prisma.galleryImage.count({ where: { imageUrl: url } }),
    prisma.homeHeroSlide.count({ where: { OR: [{ imageUrl: url }, { mobileImageUrl: url }] } }),
    prisma.homeService.count({ where: { imageUrl: url } }),
    prisma.hygieneStandard.count({ where: { imageUrl: url } }),
    prisma.banquetHall.count({ where: { imageUrl: url } }),
    prisma.banquetPackage.count({ where: { imageUrl: url } }),
  ]);

  return (
    menuCount +
      galleryCount +
      heroCount +
      serviceCount +
      hygieneCount +
      banquetHallCount +
      banquetPkgCount >
    0
  );
}

export async function deleteMediaAssetSafely(id: number): Promise<void> {
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    throw new Error("Media asset not found.");
  }

  const inUse = await isImageUrlInUse(asset.url);
  if (inUse) {
    throw new Error("Cannot delete image while it is still referenced on the website.");
  }

  if (asset.provider === "local" && asset.url.startsWith("/uploads/")) {
    const filePath = path.join(process.cwd(), "public", asset.url.replace(/^\//, ""));
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await prisma.mediaAsset.delete({ where: { id } });
}
