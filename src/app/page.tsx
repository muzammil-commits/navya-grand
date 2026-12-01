import React from "react";
import { HomeClient } from "@/components/HomeClient";
import {
  getAllCategories,
  getAllProducts,
  getSignatureProducts,
  getSiteContent,
} from "@/lib/db";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const siteContent = getSiteContent();
  const signatureProducts = getSignatureProducts();
  const categories = getAllCategories();
  const vegThaliProduct =
    getAllProducts().find((p) => p.slug === "grand-andhra-veg-thali") || null;

  return (
    <HomeClient
      siteContent={siteContent}
      signatureProducts={signatureProducts}
      categories={categories}
      vegThaliProduct={vegThaliProduct}
    />
  );
}
