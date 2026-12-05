import { NextRequest, NextResponse } from "next/server";
import { BanquetEnquiryStatus } from "@prisma/client";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { mapBanquetStatusToClient } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function toPrismaBanquetStatus(raw: string): BanquetEnquiryStatus {
  const s = raw.trim().toUpperCase().replace(/\s+/g, "_");
  switch (s) {
    case "CONTACTED":
      return "CONTACTED";
    case "SITE_VISIT_SCHEDULED":
    case "DISCUSSION":
      return "DISCUSSION";
    case "QUOTATION_SENT":
      return "QUOTATION_SENT";
    case "BOOKED":
    case "CONFIRMED":
      return "CONFIRMED";
    case "REJECTED":
      return "REJECTED";
    case "CLOSED":
    case "COMPLETED":
      return "COMPLETED";
    default:
      return "NEW";
  }
}

export async function GET() {
  const auth = await requireAdmin("banquet.read");
  if (auth.errorResponse) return auth.errorResponse;

  const rows = await prisma.banquetEnquiry.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    enquiries: rows.map((e) => ({
      id: e.id,
      enquiryRef: e.enquiryRef,
      customerName: e.customerName,
      phone: e.phone,
      email: e.email || "",
      eventType: e.eventType,
      eventDate: e.eventDate,
      guestCount: e.guestCount,
      hallPreference: e.hallPreference || "",
      selectedPackage: e.selectedPackage || "",
      requirements: e.requirements || "",
      message: e.message || "",
      internalNotes: e.internalNotes || "",
      status: mapBanquetStatusToClient(e.status),
      rawStatus: e.status,
      createdAt: e.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin("banquet.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
    }

    const existing = await prisma.banquetEnquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    const updated = await prisma.banquetEnquiry.update({
      where: { id },
      data: {
        ...(body.status ? { status: toPrismaBanquetStatus(String(body.status)) } : {}),
        ...(body.internalNotes !== undefined
          ? { internalNotes: String(body.internalNotes).trim() }
          : {}),
        ...(body.hallPreference !== undefined
          ? { hallPreference: String(body.hallPreference).trim() }
          : {}),
        ...(body.selectedPackage !== undefined
          ? { selectedPackage: String(body.selectedPackage).trim() }
          : {}),
      },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "banquet_enquiry",
      recordId: updated.id,
      previousValues: { status: existing.status },
      updatedValues: { status: updated.status },
    });

    return NextResponse.json({
      success: true,
      enquiry: { ...updated, status: mapBanquetStatusToClient(updated.status) },
    });
  } catch (error) {
    console.error("PATCH /api/admin/banquet-enquiries error:", error);
    return NextResponse.json({ error: "Failed to update banquet enquiry." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin("banquet.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid enquiry ID." }, { status: 400 });
    }

    const deleted = await prisma.banquetEnquiry.delete({ where: { id } });
    await logAdminActivity({
      admin: auth.admin,
      action: "DELETE",
      module: "banquet_enquiry",
      recordId: id,
      previousValues: { enquiryRef: deleted.enquiryRef, customerName: deleted.customerName },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/banquet-enquiries error:", error);
    return NextResponse.json({ error: "Failed to delete enquiry." }, { status: 500 });
  }
}
