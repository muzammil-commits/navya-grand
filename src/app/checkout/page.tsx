import React from "react";
import type { Metadata } from "next";
import { PageHeaderBanner } from "@/components/PageHeaderBanner";
import { CheckoutClient } from "@/components/CheckoutClient";
import { getPublishedSiteContent } from "@/lib/cms";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your food order with Navya Grand, Vidyanagar, Guntur. Delivery across supported Guntur pincodes or quick takeaway.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const { deliveryConfig, contact } = await getPublishedSiteContent();

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Secure Checkout"
        title="Complete Your Order"
        description="Review your dishes, select Home Delivery or Restaurant Takeaway, and confirm your payment option."
        breadcrumbs={[
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />
      <CheckoutClient deliveryConfig={deliveryConfig} contact={contact} />
    </div>
  );
}

