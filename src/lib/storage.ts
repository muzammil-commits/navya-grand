import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "./prisma";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

export type StorageProvider = "local" | "cloudinary" | "s3" | "vercel_blob";

export function getStorageProvider(): StorageProvider {
  const p = (process.env.IMAGE_STORAGE_PROVIDER || "local").toLowerCase();
  if (p === "cloudinary" || p === "s3" || p === "vercel_blob") return p;
  return "local";
}

export function validateImageFile(file: File): { ok: true; ext: string } | { ok: false; error: string } {
  const ext = ALLOWED_MIME[file.type];
  if (!ext) {
    return { ok: false, error: "Only JPG, PNG, WebP, and AVIF images are allowed." };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: "Image size must be 5 MB or smaller." };
  }
  return { ok: true, ext };
}

async function uploadToCloudinary(buffer: Buffer, filename: string, mimeType: string) {
  const cloudName = process.env.IMAGE_STORAGE_BUCKET;
  const apiKey = process.env.IMAGE_STORAGE_ACCESS_KEY;
  const apiSecret = process.env.IMAGE_STORAGE_SECRET_KEY;
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary storage is selected but IMAGE_STORAGE_BUCKET, IMAGE_STORAGE_ACCESS_KEY, or IMAGE_STORAGE_SECRET_KEY is missing."
    );
  }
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
  const token = process.env.IMAGE_STORAGE_ACCESS_KEY || process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error(
      "Vercel Blob storage is selected but IMAGE_STORAGE_ACCESS_KEY (or BLOB_READ_WRITE_TOKEN) is missing."
    );
  }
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
  const safeBase = params.file.name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40) || "asset";

  const filename = `ng-${safeBase}-${Date.now()}-${crypto.randomBytes(3).toString("hex")}${check.ext}`;
  const provider = getStorageProvider();

  let url = "";
  let storageKey = filename;

  if (provider === "cloudinary") {
    const out = await uploadToCloudinary(buffer, filename, params.file.type);
    url = out.url;
    storageKey = out.storageKey;
  } else if (provider === "vercel_blob") {
    const out = await uploadToVercelBlob(buffer, filename, params.file.type);
    url = out.url;
    storageKey = out.storageKey;
  } else if (provider === "s3") {
    const publicBase = process.env.IMAGE_STORAGE_PUBLIC_URL;
    if (!publicBase || !process.env.IMAGE_STORAGE_BUCKET || !process.env.IMAGE_STORAGE_ACCESS_KEY) {
      throw new Error(
        "S3/R2 storage requires IMAGE_STORAGE_BUCKET, IMAGE_STORAGE_ACCESS_KEY, IMAGE_STORAGE_SECRET_KEY, and IMAGE_STORAGE_PUBLIC_URL."
      );
    }
    throw new Error(
      "Direct S3 SDK upload requires @aws-sdk/client-s3; configure IMAGE_STORAGE_PROVIDER=cloudinary, vercel_blob, or local."
    );
  } else {
    // Local filesystem storage (development / self-hosted Node server)
    if (process.env.VERCEL) {
      throw new Error(
        "Permanent uploads on Vercel require IMAGE_STORAGE_PROVIDER=cloudinary or vercel_blob. Local filesystem is ephemeral on Vercel."
      );
    }
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const targetPath = path.join(uploadDir, filename);
    fs.writeFileSync(targetPath, buffer);
    url = `/uploads/${filename}`;
    storageKey = `public/uploads/${filename}`;
  }

  const asset = await prisma.mediaAsset.create({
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
  });

  return asset;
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
