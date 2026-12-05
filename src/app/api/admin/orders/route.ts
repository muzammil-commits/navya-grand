import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mapOrderStatusToLabel, mapPaymentStatusToClient } from "@/lib/cms";
import { prisma } from "@/lib/prisma";
import type { PaymentMethod } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin("orders.read");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || 50)));
    const q = (searchParams.get("q") || "").trim();

    const where = q
      ? {
          OR: [
            { orderRef: { contains: q } },
            { customerName: { contains: q } },
            { phone: { contains: q } },
          ],
        }
      : {};

    const [total, rows] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "asc" } },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      total,
      page,
      limit,
      orders: rows.map((o) => ({
        id: o.id,
        orderRef: o.orderRef,
        customerName: o.customerName,
        phone: o.phone,
        email: o.email || "",
        orderType: o.orderType === "TAKEAWAY" ? "takeaway" : "delivery",
        address: o.address,
        landmark: o.landmark || "",
        city: o.city,
        pincode: o.pincode,
        instructions: o.instructions || "",
        items: o.items.map((i) => ({
          productId: i.menuItemId || 0,
          name: i.name,
          variantLabel: i.variantLabel,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          lineTotal: i.lineTotal,
        })),
        subtotal: o.subtotal,
        deliveryCharge: o.deliveryCharge,
        taxAmount: o.taxAmount,
        discountAmount: o.discountAmount,
        totalAmount: o.totalAmount,
        paymentMethod: o.paymentMethod.toLowerCase() as PaymentMethod,
        paymentStatus: mapPaymentStatusToClient(o.paymentStatus),
        paymentRef: o.paymentRef || "",
        orderStatus: mapOrderStatusToLabel(o.orderStatus),
        estimatedTime: o.estimatedTime,
        statusHistory: o.statusHistory.map((h) => ({
          status: mapOrderStatusToLabel(h.status),
          note: h.note,
          createdAt: h.createdAt.toISOString(),
        })),
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}
