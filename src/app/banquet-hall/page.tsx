import React from "react";
import type { Metadata } from "next";
import { PageHeaderBanner } from "@/components/PageHeaderBanner";
import { BanquetHallClient } from "@/components/BanquetHallClient";
import { getPublishedBanquetData, getPublishedSiteContent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Banquet Hall & Function Halls in Guntur | Navya Grand",
  description:
    "Multicuisine Family Restaurant and Function Halls of 300 capacity and 100 capacity in prime location of Vidyanagar, Guntur. Free venue for 50+ guests, Veg & Non-Veg catering packages.",
};

export default async function BanquetHallPage() {
  const [banquet, site] = await Promise.all([
    getPublishedBanquetData(),
    getPublishedSiteContent(),
  ]);

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Celebrate Every Special Moment"
        title="Navya Grand Function Halls & Banquets"
        description="Two grand air-conditioned function halls (300 & 100 capacity) in Vidyanagar, Guntur with 12 years of hospitality excellence, deluxe staging, and bespoke catering."
        breadcrumbs={[{ label: "Banquet Hall" }]}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
        <BanquetHallClient
          initialPackages={banquet.packages}
          initialSlides={banquet.showcase.slides}
          initialMenuSheets={banquet.showcase.menuSheets}
          freeVenueOffer={banquet.showcase.freeVenueOffer}
          guestAdvisory={banquet.showcase.guestAdvisory}
          contact={site.contact}
        />
      </div>
    </div>
  );
}
