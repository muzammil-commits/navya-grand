import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateReference, logAdminActivity, requireAdmin } from "@/lib/auth";
import { mapOrderStatusToLabel, mapPaymentStatusToClient } from "@/lib/cms";
import { prisma } from "@/lib/prisma";
import type { PaymentMethod } from "@/lib/types";

export const dynamic = "force-dynamic";

const adminOrderSchema = z.object({
  customerName: z.string().trim().min(2).max(150),
  phone: z.string().trim().min(10).max(20),
  email: z.string().trim().optional().default(""),
  orderType: z.enum(["delivery", "takeaway"]).default("delivery"),
  address: z.string().trim().max(500).optional().default(""),
  city: z.string().trim().optional().default("Guntur"),
  pincode: z.string().trim().optional().default("522007"),
  paymentMethod: z.enum(["cod", "pickup", "upi"]).default("cod"),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(50),
      })
    )
    .min(1, "Select at least one dish."),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin("orders.read");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    // Lightweight poll for new-order buzz sound
    if (searchParams.get("summary") === "1") {
      const [pendingCount, latestOrder] = await Promise.all([
        prisma.order.count({ where: { orderStatus: "PENDING" } }),
        prisma.order.findFirst({
          orderBy: { id: "desc" },
          select: { id: true, orderRef: true, customerName: true, totalAmount: true },
        }),
      ]);
      return NextResponse.json({ pendingCount, latestOrder });
    }

    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 100)));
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
        rawStatus: o.orderStatus,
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

export async function POST(req: NextRequest) {
  const auth = await requireAdmin("orders.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = adminOrderSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const verifiedItems: Array<{
      menuItemId: number;
      name: string;
      unitPrice: number;
      quantity: number;
      lineTotal: number;
    }> = [];
    let subtotal = 0;

    for (const item of data.items) {
      const product = await prisma.menuItem.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        return NextResponse.json({ error: "Selected dish not found." }, { status: 400 });
      }
      const unitPrice = product.discountedPrice ?? product.price;
      const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
      subtotal += lineTotal;
      verifiedItems.push({
        menuItemId: product.id,
        name: product.name,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      });
    }

    const taxAmount = Math.round(subtotal * 0.05 * 100) / 100;
    const deliveryCharge = data.orderType === "delivery" && subtotal < 600 ? 40 : 0;
    const totalAmount = Math.round((subtotal + taxAmount + deliveryCharge) * 100) / 100;
    const orderRef = generateReference("NG");
    const prismaPayMethod = data.paymentMethod.toUpperCase() as "COD" | "PICKUP" | "UPI";

    const created = await prisma.$transaction(
      async (tx) => {
        const customer = await tx.customer.upsert({
          where: { phone: data.phone },
          update: { name: data.customerName },
          create: {
            name: data.customerName,
            phone: data.phone,
            email: data.email || null,
            defaultAddress: data.address || null,
            defaultCity: data.city,
            defaultPincode: data.pincode,
            isActive: true,
          },
        });

        return tx.order.create({
          data: {
            orderRef,
            customerId: customer.id,
            customerName: data.customerName,
            phone: data.phone,
            email: data.email || null,
            orderType: data.orderType === "takeaway" ? "TAKEAWAY" : "DELIVERY",
            address: data.address || "Vidyanagar, Guntur",
            city: data.city,
            pincode: data.pincode,
            subtotal,
            deliveryCharge,
            taxAmount,
            discountAmount: 0,
            totalAmount,
            paymentMethod: prismaPayMethod,
            paymentStatus: "PENDING",
            orderStatus: "PENDING",
            estimatedTime: "30–40 mins",
            items: { create: verifiedItems },
            statusHistory: {
              create: {
                status: "PENDING",
                note: `Created by admin (${auth.admin.username})`,
                changedById: auth.admin.userId,
              },
            },
          },
          include: { items: true },
        });
      },
      { maxWait: 10000, timeout: 15000 }
    );

    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE",
      module: "order",
      recordId: created.id,
      updatedValues: { orderRef: created.orderRef, totalAmount: created.totalAmount },
    });

    return NextResponse.json({ order: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/orders error:", error);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
