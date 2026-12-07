import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateReference } from "@/lib/auth";
import {
  getPublishedSiteContent,
  mapOrderStatusToLabel,
  mapPaymentStatusToClient,
} from "@/lib/cms";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import type { OrderItemSnapshot, OrderType, PaymentMethod } from "@/lib/types";

const orderItemSchema = z.object({
  productId: z.number().int().positive(),
  variantLabel: z.string().nullable().optional(),
  quantity: z.number().int().min(1).max(50),
  instructions: z.string().max(200).optional(),
});

const createOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Please enter your full name.").max(150),
  phone: z.string().trim().min(10, "Please enter a valid 10-digit mobile number.").max(20),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional(),
  orderType: z.enum(["delivery", "takeaway"]).default("delivery"),
  address: z.string().trim().max(500).optional(),
  landmark: z.string().trim().max(200).optional(),
  city: z.string().trim().max(100).optional(),
  pincode: z.string().trim().max(20).optional(),
  instructions: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(["cod", "pickup", "upi", "gateway"]),
  paymentRef: z.string().trim().max(150).optional(),
  items: z.array(orderItemSchema).min(1, "Your cart is empty."),
});

function normalizePhone(raw: string): string {
  return raw.replace(/[^\d+]/g, "").trim();
}

export async function POST(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Please set DATABASE_URL." },
        { status: 503 }
      );
    }

    const rawBody = await req.json();
    const parsed = createOrderSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid order details." },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const phone = normalizePhone(body.phone);
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const orderType: OrderType = body.orderType;
    const address = String(body.address || "").trim();
    const landmark = String(body.landmark || "").trim();
    const city = String(body.city || "Guntur").trim() || "Guntur";
    const pincode = String(body.pincode || "").trim();
    const instructions = String(body.instructions || "").trim();
    const paymentMethod: PaymentMethod = body.paymentMethod;
    const paymentRef = String(body.paymentRef || "").trim();

    const siteContent = await getPublishedSiteContent();
    const deliveryConfig = siteContent.deliveryConfig;

    if (orderType === "delivery") {
      if (address.length < 6) {
        return NextResponse.json(
          { error: "Please enter a complete delivery address." },
          { status: 400 }
        );
      }
      if (!deliveryConfig.supportedPincodes.includes(pincode)) {
        return NextResponse.json(
          {
            error: `Delivery is currently available only in Guntur supported pincodes (${deliveryConfig.supportedPincodes.join(", ")}). You can still choose Restaurant Takeaway.`,
          },
          { status: 400 }
        );
      }
    }

    const allowedMethods: PaymentMethod[] =
      orderType === "delivery" ? ["cod", "upi", "gateway"] : ["pickup", "upi", "gateway"];
    if (!allowedMethods.includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Selected payment method is not supported for this order type." },
        { status: 400 }
      );
    }

    if (paymentMethod === "gateway" && !deliveryConfig.gatewayConfigured) {
      return NextResponse.json(
        {
          error:
            "Online payment gateway is pending merchant key configuration. Please choose Cash on Delivery / Pay at Pickup or UPI Transfer Verification.",
        },
        { status: 400 }
      );
    }

    if (paymentMethod === "upi" && paymentRef.length < 6) {
      return NextResponse.json(
        {
          error:
            "Please enter your UPI transaction / UTR reference number (at least 6 characters) after initiating the transfer, or select Cash on Delivery / Pay at Pickup.",
        },
        { status: 400 }
      );
    }

    const verifiedItems: OrderItemSnapshot[] = [];
    let subtotal = 0;

    for (const item of body.items) {
      const product = await prisma.menuItem.findUnique({
        where: { id: item.productId },
        include: { variants: { where: { isAvailable: true } } },
      });

      if (!product || !product.isPublished) {
        return NextResponse.json(
          { error: "One or more selected dishes no longer exist." },
          { status: 400 }
        );
      }
      if (!product.isAvailable) {
        return NextResponse.json(
          {
            error: `"${product.name}" is currently unavailable. Please remove it from your cart.`,
          },
          { status: 400 }
        );
      }

      let unitPrice = product.discountedPrice ?? product.price;
      let resolvedVariant: string | null = null;

      if (item.variantLabel && product.variants.length > 0) {
        const matched = product.variants.find((v) => v.label === item.variantLabel);
        if (!matched) {
          return NextResponse.json(
            {
              error: `Selected portion size for "${product.name}" is no longer available.`,
            },
            { status: 400 }
          );
        }
        unitPrice = matched.discountedPrice ?? matched.price;
        resolvedVariant = matched.label;
      }

      const lineTotal = Math.round(unitPrice * item.quantity * 100) / 100;
      subtotal += lineTotal;

      verifiedItems.push({
        productId: product.id,
        name: product.name,
        variantLabel: resolvedVariant,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
        instructions: item.instructions ? item.instructions.trim() : undefined,
      });
    }

    const deliveryCharge =
      orderType === "delivery" && subtotal < deliveryConfig.freeDeliveryAbove
        ? deliveryConfig.deliveryFee
        : 0;
    const taxAmount =
      Math.round(((subtotal * deliveryConfig.taxRatePercent) / 100) * 100) / 100;
    const discountAmount = 0;
    const totalAmount =
      Math.round((subtotal + deliveryCharge + taxAmount - discountAmount) * 100) / 100;

    const prismaPaymentMethod = paymentMethod.toUpperCase() as
      | "COD"
      | "PICKUP"
      | "UPI"
      | "GATEWAY";
    const prismaPaymentStatus =
      paymentMethod === "upi" ? "AWAITING_VERIFICATION" : "PENDING";

    const orderRef = generateReference("NG");
    const estimatedTime =
      orderType === "delivery"
        ? "35–45 mins (subject to kitchen confirmation)"
        : "20–30 mins (subject to kitchen confirmation)";

    const resolvedAddress =
      orderType === "delivery"
        ? address
        : "Restaurant Counter Pickup (Vidyanagar Main Road, Guntur)";
    const resolvedPincode = orderType === "delivery" ? pincode : "522007";

    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { phone },
        update: {
          name: body.customerName,
          ...(body.email ? { email: body.email } : {}),
          ...(orderType === "delivery"
            ? {
                defaultAddress: address,
                defaultLandmark: landmark || null,
                defaultCity: city,
                defaultPincode: pincode,
              }
            : {}),
        },
        create: {
          name: body.customerName,
          phone,
          email: body.email || null,
          defaultAddress: orderType === "delivery" ? address : null,
          defaultLandmark: landmark || null,
          defaultCity: city,
          defaultPincode: resolvedPincode,
        },
      });

      const order = await tx.order.create({
        data: {
          orderRef,
          customerId: customer.id,
          customerName: body.customerName,
          phone,
          email: body.email || null,
          orderType: orderType === "takeaway" ? "TAKEAWAY" : "DELIVERY",
          address: resolvedAddress,
          landmark: landmark || null,
          city,
          pincode: resolvedPincode,
          instructions: instructions || null,
          subtotal,
          deliveryCharge,
          taxAmount,
          discountAmount,
          totalAmount,
          paymentMethod: prismaPaymentMethod,
          paymentStatus: prismaPaymentStatus,
          paymentRef: paymentRef || null,
          orderStatus: "PENDING",
          estimatedTime,
          items: {
            create: verifiedItems.map((i) => ({
              menuItemId: i.productId,
              name: i.name,
              variantLabel: i.variantLabel,
              unitPrice: i.unitPrice,
              quantity: i.quantity,
              lineTotal: i.lineTotal,
              instructions: i.instructions || null,
            })),
          },
          statusHistory: {
            create: {
              status: "PENDING",
              note: "Order placed by customer",
            },
          },
          payments: {
            create: {
              method: prismaPaymentMethod,
              status: prismaPaymentStatus,
              amount: totalAmount,
              reference: paymentRef || null,
            },
          },
          ...(orderType === "delivery"
            ? {
                deliveryDetail: {
                  create: {
                    address: resolvedAddress,
                    landmark: landmark || null,
                    city,
                    pincode: resolvedPincode,
                  },
                },
              }
            : {}),
        },
        include: { items: true },
      });

      await tx.notificationRecord.create({
        data: {
          type: "ORDER",
          title: `New Order ${order.orderRef}`,
          message: `${order.customerName} placed a ₹${order.totalAmount} ${orderType} order.`,
          linkHref: "/admin",
        },
      });

      return order;
    },
    { maxWait: 10000, timeout: 15000 }
    );

    return NextResponse.json(
      {
        order: {
          id: created.id,
          orderRef: created.orderRef,
          customerName: created.customerName,
          phone: created.phone,
          email: created.email || "",
          orderType: created.orderType === "TAKEAWAY" ? "takeaway" : "delivery",
          address: created.address,
          landmark: created.landmark || "",
          city: created.city,
          pincode: created.pincode,
          instructions: created.instructions || "",
          items: verifiedItems,
          subtotal: created.subtotal,
          deliveryCharge: created.deliveryCharge,
          taxAmount: created.taxAmount,
          discountAmount: created.discountAmount,
          totalAmount: created.totalAmount,
          paymentMethod,
          paymentStatus: mapPaymentStatusToClient(created.paymentStatus),
          paymentRef: created.paymentRef || "",
          orderStatus: mapOrderStatusToLabel(created.orderStatus),
          estimatedTime: created.estimatedTime,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Unable to place order right now. Please try again." },
      { status: 500 }
    );
  }
}
