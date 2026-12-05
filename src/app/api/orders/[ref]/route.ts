import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { getOrderByRefFromDb, mapOrderStatusToLabel } from "@/lib/cms";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const { ref } = await context.params;
    const { searchParams } = new URL(req.url);
    const phone = (searchParams.get("phone") || "").replace(/\D/g, "");

    const order = await getOrderByRefFromDb(ref);
    if (!order) {
      return NextResponse.json(
        { error: "Order reference not found." },
        { status: 404 }
      );
    }

    const admin = await getCurrentAdmin();
    const orderDigits = order.phone.replace(/\D/g, "");
    const phoneMatches =
      phone.length >= 4 && orderDigits.endsWith(phone.slice(-10));

    if (!admin && !phoneMatches) {
      return NextResponse.json(
        {
          error:
            "Please provide the mobile number used when placing this order to view full tracking details.",
          requiresPhone: true,
        },
        { status: 403 }
      );
    }

    const history = await prisma.orderStatusHistory.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      order,
      statusHistory: history.map((h) => ({
        status: mapOrderStatusToLabel(h.status),
        note: h.note,
        createdAt: h.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/orders/[ref] error:", error);
    return NextResponse.json(
      { error: "Failed to retrieve order details." },
      { status: 500 }
    );
  }
}
