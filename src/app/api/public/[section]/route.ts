import { NextRequest, NextResponse } from "next/server";
import {
  getPublishedBanquetData,
  getPublishedCategories,
  getPublishedGallery,
  getPublishedHygiene,
  getPublishedNavigationAndFooter,
  getPublishedProducts,
  getPublishedSignatureProducts,
  getPublishedSiteContent,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ section: string }> }
) {
  try {
    const { section } = await context.params;
    switch (section) {
      case "site-settings": {
        const [site, nav] = await Promise.all([
          getPublishedSiteContent(),
          getPublishedNavigationAndFooter(),
        ]);
        return NextResponse.json({
          contact: site.contact,
          deliveryConfig: site.deliveryConfig,
          headerLinks: nav.headerLinks,
          footer: nav.footer,
        });
      }
      case "home": {
        const [site, categories, signatureProducts, hygiene] = await Promise.all([
          getPublishedSiteContent(),
          getPublishedCategories(),
          getPublishedSignatureProducts(),
          getPublishedHygiene(),
        ]);
        return NextResponse.json({
          heroSlides: site.heroSlides,
          services: site.services,
          about: site.about,
          testimonials: site.testimonials,
          categories,
          signatureProducts,
          hygieneStandards: hygiene.standards,
        });
      }
      case "about": {
        const site = await getPublishedSiteContent();
        return NextResponse.json({ about: site.about });
      }
      case "services": {
        const site = await getPublishedSiteContent();
        return NextResponse.json({ services: site.services });
      }
      case "hygiene": {
        const hygiene = await getPublishedHygiene();
        return NextResponse.json(hygiene);
      }
      case "testimonials": {
        const site = await getPublishedSiteContent();
        return NextResponse.json({ testimonials: site.testimonials });
      }
      case "gallery": {
        const gallery = await getPublishedGallery();
        return NextResponse.json(gallery);
      }
      case "contact": {
        const site = await getPublishedSiteContent();
        return NextResponse.json({ contact: site.contact });
      }
      case "banquet": {
        const banquet = await getPublishedBanquetData();
        return NextResponse.json(banquet);
      }
      case "menu": {
        const [categories, items] = await Promise.all([
          getPublishedCategories(),
          getPublishedProducts(false),
        ]);
        return NextResponse.json({ categories, items });
      }
      default:
        return NextResponse.json({ error: "Unknown public section." }, { status: 404 });
    }
  } catch (error) {
    console.error("GET /api/public/[section] error:", error);
    return NextResponse.json(
      { error: "Failed to load public content." },
      { status: 500 }
    );
  }
}
