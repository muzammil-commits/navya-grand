import { NextRequest, NextResponse } from "next/server";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import {
  mapLabelToPrismaOrderStatus,
  mapOrderStatusToLabel,
  mapPaymentStatusToClient,
} from "@/lib/cms";
import { prisma } from "@/lib/prisma";
import type { PaymentMethod } from "@/lib/types";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin("orders.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid order ID." }, { status: 400 });
    }

    const existing = await prisma.order.findUnique({ where: { id: numericId } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const body = await req.json();
    const nextOrderStatus = body.orderStatus
      ? mapLabelToPrismaOrderStatus(String(body.orderStatus))
      : undefined;
    const nextPaymentStatus = body.paymentStatus
      ? (String(body.paymentStatus).toUpperCase() as
          | "PENDING"
          | "AWAITING_VERIFICATION"
          | "PAID"
          | "FAILED")
      : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: numericId },
        data: {
          ...(nextOrderStatus ? { orderStatus: nextOrderStatus } : {}),
          ...(nextPaymentStatus ? { paymentStatus: nextPaymentStatus } : {}),
          ...(body.estimatedTime !== undefined
            ? { estimatedTime: String(body.estimatedTime).trim() }
            : {}),
        },
        include: { items: true },
      });

      if (nextOrderStatus && nextOrderStatus !== existing.orderStatus) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: numericId,
            status: nextOrderStatus,
            note: body.note ? String(body.note).trim() : `Updated by ${auth.admin.username}`,
            changedById: auth.admin.userId,
          },
        });
      }

      if (nextPaymentStatus) {
        await tx.payment.updateMany({
          where: { orderId: numericId },
          data: {
            status: nextPaymentStatus,
            ...(nextPaymentStatus === "PAID" ? { verifiedAt: new Date() } : {}),
          },
        });
      }

      return order;
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "order",
      recordId: updated.id,
      previousValues: {
        orderStatus: existing.orderStatus,
        paymentStatus: existing.paymentStatus,
      },
      updatedValues: {
        orderStatus: updated.orderStatus,
        paymentStatus: updated.paymentStatus,
      },
    });

    return NextResponse.json({
      order: {
        id: updated.id,
        orderRef: updated.orderRef,
        customerName: updated.customerName,
        phone: updated.phone,
        email: updated.email || "",
        orderType: updated.orderType === "TAKEAWAY" ? "takeaway" : "delivery",
        address: updated.address,
        landmark: updated.landmark || "",
        city: updated.city,
        pincode: updated.pincode,
        instructions: updated.instructions || "",
        items: updated.items.map((i) => ({
          productId: i.menuItemId || 0,
          name: i.name,
          variantLabel: i.variantLabel,
          unitPrice: i.unitPrice,
          quantity: i.quantity,
          lineTotal: i.lineTotal,
        })),
        subtotal: updated.subtotal,
        deliveryCharge: updated.deliveryCharge,
        taxAmount: updated.taxAmount,
        discountAmount: updated.discountAmount,
        totalAmount: updated.totalAmount,
        paymentMethod: updated.paymentMethod.toLowerCase() as PaymentMethod,
        paymentStatus: mapPaymentStatusToClient(updated.paymentStatus),
        paymentRef: updated.paymentRef || "",
        orderStatus: mapOrderStatusToLabel(updated.orderStatus),
        estimatedTime: updated.estimatedTime,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
}
