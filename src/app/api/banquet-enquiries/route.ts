import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateReference } from "@/lib/auth";
import { mapBanquetStatusToClient } from "@/lib/cms";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const banquetSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(150),
  phone: z.string().trim().min(10, "Please enter a valid 10-digit phone number.").max(25),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional(),
  eventType: z.string().trim().min(1, "Please select an event type.").max(120),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid event date."),
  guestCount: z.coerce
    .number()
    .int()
    .min(15, "Expected guest count must be between 15 and 2000.")
    .max(2000, "Expected guest count must be between 15 and 2000."),
  hallPreference: z.string().trim().max(150).optional(),
  selectedPackage: z.string().trim().max(150).optional(),
  requirements: z.string().trim().max(500).optional(),
  message: z.string().trim().max(1000).optional(),
});

export async function POST(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const raw = await req.json();
    const parsed = banquetSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid banquet enquiry." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const digits = data.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (data.eventDate < todayStr) {
      return NextResponse.json(
        { error: "Event date cannot be in the past." },
        { status: 400 }
      );
    }

    const enquiryRef = generateReference("BNQ");

    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { phone: data.phone },
        update: {
          name: data.customerName,
          ...(data.email ? { email: data.email } : {}),
        },
        create: {
          name: data.customerName,
          phone: data.phone,
          email: data.email || null,
        },
      });

      const enquiry = await tx.banquetEnquiry.create({
        data: {
          enquiryRef,
          customerId: customer.id,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email || null,
          eventType: data.eventType,
          eventDate: data.eventDate,
          guestCount: data.guestCount,
          hallPreference: data.hallPreference || null,
          selectedPackage: data.selectedPackage || null,
          requirements: data.requirements || null,
          message: data.message || null,
          status: "NEW",
        },
      });

      await tx.notificationRecord.create({
        data: {
          type: "BANQUET",
          title: `New Banquet Enquiry ${enquiryRef}`,
          message: `${data.customerName} enquired for ${data.eventType} (${data.guestCount} guests) on ${data.eventDate}.`,
          linkHref: "/admin",
        },
      });

      return enquiry;
    });

    return NextResponse.json(
      {
        enquiry: {
          id: created.id,
          enquiryRef: created.enquiryRef,
          customerName: created.customerName,
          phone: created.phone,
          email: created.email || "",
          eventType: created.eventType,
          eventDate: created.eventDate,
          guestCount: created.guestCount,
          requirements: created.requirements || "",
          message: created.message || "",
          status: mapBanquetStatusToClient(created.status),
          createdAt: created.createdAt.toISOString(),
        },
        message:
          "Banquet enquiry submitted. Our events coordinator will contact you to confirm hall availability and custom menu packages.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/banquet-enquiries error:", error);
    return NextResponse.json(
      { error: "Unable to submit banquet enquiry right now." },
      { status: 500 }
    );
  }
}
