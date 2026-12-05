import { NextRequest, NextResponse } from "next/server";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { getPublishedSiteContent, revalidatePublicSite } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin("cms.read");
  if (auth.errorResponse) return auth.errorResponse;

  const content = await getPublishedSiteContent();
  return NextResponse.json(content);
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin("cms.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();

    if (body.contact && typeof body.contact === "object") {
      const existing = await prisma.contactInformation.findFirst({
        orderBy: { id: "asc" },
      });
      if (existing) {
        await prisma.contactInformation.update({
          where: { id: existing.id },
          data: {
            brandName: body.contact.brandName ?? existing.brandName,
            addressLine1: body.contact.addressLine1 ?? existing.addressLine1,
            addressLine2: body.contact.addressLine2 ?? existing.addressLine2,
            city: body.contact.city ?? existing.city,
            pincode: body.contact.pincode ?? existing.pincode,
            primaryPhone: body.contact.primaryPhone ?? existing.primaryPhone,
            landline: body.contact.landline ?? existing.landline,
            email: body.contact.email ?? existing.email,
            whatsappNumber: body.contact.whatsappNumber ?? existing.whatsappNumber,
            openingHours: body.contact.openingHours ?? existing.openingHours,
            mapEmbedUrl: body.contact.mapEmbedUrl ?? existing.mapEmbedUrl,
            mapDirectionsUrl: body.contact.mapDirectionsUrl ?? existing.mapDirectionsUrl,
          },
        });
      }
    }

    if (body.about && typeof body.about === "object") {
      const existing = await prisma.aboutContent.findFirst({ orderBy: { id: "asc" } });
      if (existing) {
        await prisma.aboutContent.update({
          where: { id: existing.id },
          data: {
            title: body.about.heading ?? existing.title,
            description: body.about.summary ?? existing.description,
            extendedStory: body.about.extendedStory ?? existing.extendedStory,
            imageUrl: body.about.imageUrl ?? existing.imageUrl,
          },
        });
      }
    }

    if (body.deliveryConfig && typeof body.deliveryConfig === "object") {
      const existing = await prisma.deliveryConfig.findFirst({ orderBy: { id: "asc" } });
      if (existing) {
        await prisma.deliveryConfig.update({
          where: { id: existing.id },
          data: {
            supportedCity: body.deliveryConfig.supportedCity ?? existing.supportedCity,
            supportedPincodesJson: Array.isArray(body.deliveryConfig.supportedPincodes)
              ? JSON.stringify(body.deliveryConfig.supportedPincodes)
              : existing.supportedPincodesJson,
            deliveryFee:
              body.deliveryConfig.deliveryFee !== undefined
                ? Number(body.deliveryConfig.deliveryFee)
                : existing.deliveryFee,
            freeDeliveryAbove:
              body.deliveryConfig.freeDeliveryAbove !== undefined
                ? Number(body.deliveryConfig.freeDeliveryAbove)
                : existing.freeDeliveryAbove,
            taxRatePercent:
              body.deliveryConfig.taxRatePercent !== undefined
                ? Number(body.deliveryConfig.taxRatePercent)
                : existing.taxRatePercent,
            deliveryHoursNote:
              body.deliveryConfig.deliveryHoursNote ?? existing.deliveryHoursNote,
            upiId: body.deliveryConfig.upiId ?? existing.upiId,
          },
        });
      }
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "site_content",
      updatedValues: Object.keys(body),
    });

    revalidatePublicSite();
    const updated = await getPublishedSiteContent();
    return NextResponse.json(updated);
  } catch (error) {
    console.error("PATCH /api/admin/content error:", error);
    return NextResponse.json({ error: "Failed to update site content." }, { status: 500 });
  }
}
