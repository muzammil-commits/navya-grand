import React from "react";
import type { Metadata } from "next";
import { PageHeaderBanner } from "@/components/PageHeaderBanner";
import { GalleryClient } from "@/components/GalleryClient";
import { getPublishedGallery } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse photos of Navya Grand's signature dishes, fine dining restaurant interior, banquet hall, and culinary preparation in Guntur.",
};

export default async function GalleryPage() {
  const { categories, images } = await getPublishedGallery();

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Visual Tour"
        title="Navya Grand Gallery"
        description="Explore our signature dishes, warm fine dining room, banquet celebrations, and clean culinary spaces."
        breadcrumbs={[{ label: "Gallery" }]}
      />
      <GalleryClient
        initialCategories={categories.map((c) => c.title)}
        initialImages={images.map((img) => ({
          id: String(img.id),
          title: img.title,
          category: img.categoryTitle,
          imageUrl: img.imageUrl,
        }))}
      />
    </div>
  );
}

