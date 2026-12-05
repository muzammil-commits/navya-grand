import React from "react";
import { HomeClient } from "@/components/HomeClient";
import {
  getPublishedCategories,
  getPublishedProducts,
  getPublishedSignatureProducts,
  getPublishedSiteContent,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [siteContent, signatureProducts, categories, allProducts] =
    await Promise.all([
      getPublishedSiteContent(),
      getPublishedSignatureProducts(),
      getPublishedCategories(),
      getPublishedProducts(false),
    ]);
  const vegThaliProduct =
    allProducts.find((p) => p.slug === "grand-andhra-veg-thali") || null;

  return (
    <HomeClient
      siteContent={siteContent}
      signatureProducts={signatureProducts}
      categories={categories}
      vegThaliProduct={vegThaliProduct}
    />
  );
}
