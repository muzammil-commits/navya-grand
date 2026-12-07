import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

interface OrderBucket {
  totalOrders: number;
  pendingOrders: number;
  cancelledOrders: number;
  completedOrders: number;
  codCount: number;
  codAmount: number;
  onlineCount: number;
  onlineAmount: number;
  totalAmount: number;
}

function emptyBucket(): OrderBucket {
  return {
    totalOrders: 0,
    pendingOrders: 0,
    cancelledOrders: 0,
    completedOrders: 0,
    codCount: 0,
    codAmount: 0,
    onlineCount: 0,
    onlineAmount: 0,
    totalAmount: 0,
  };
}

function accumulateOrder(
  b: OrderBucket,
  o: { orderStatus: string; paymentMethod: string; totalAmount: number }
) {
  b.totalOrders += 1;
  if (o.orderStatus === "CANCELLED") {
    b.cancelledOrders += 1;
  } else if (o.orderStatus === "DELIVERED") {
    b.completedOrders += 1;
  } else {
    b.pendingOrders += 1;
  }

  if (o.orderStatus !== "CANCELLED") {
    b.totalAmount = Math.round((b.totalAmount + o.totalAmount) * 100) / 100;
    if (o.paymentMethod === "COD" || o.paymentMethod === "PICKUP") {
      b.codCount += 1;
      b.codAmount = Math.round((b.codAmount + o.totalAmount) * 100) / 100;
    } else {
      b.onlineCount += 1;
      b.onlineAmount = Math.round((b.onlineAmount + o.totalAmount) * 100) / 100;
    }
  }
}

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export async function GET() {
  const auth = await requireAdmin("dashboard.view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const [orders, customers, unreadMessages, pendingReservations, newEnquiries] =
      await Promise.all([
        prisma.order.findMany({
          select: {
            id: true,
            orderStatus: true,
            paymentMethod: true,
            totalAmount: true,
            createdAt: true,
          },
        }),
        prisma.customer.findMany({
          select: { id: true, isActive: true, createdAt: true },
        }),
        prisma.contactMessage.count({ where: { isRead: false } }),
        prisma.tableReservation.count({ where: { status: "PENDING" } }),
        prisma.banquetEnquiry.count({ where: { status: "NEW" } }),
      ]);

    const todayBucket = emptyBucket();
    const monthBucket = emptyBucket();
    const yearBucket = emptyBucket();
    const allBucket = emptyBucket();

    const monthlyOrders = MONTH_LABELS.map((m) => ({
      month: m,
      total: 0,
      completed: 0,
    }));

    for (const o of orders) {
      accumulateOrder(allBucket, o);
      if (o.createdAt >= yearStart) accumulateOrder(yearBucket, o);
      if (o.createdAt >= monthStart) accumulateOrder(monthBucket, o);
      if (o.createdAt >= todayStart) accumulateOrder(todayBucket, o);

      if (o.createdAt.getFullYear() === now.getFullYear()) {
        const idx = o.createdAt.getMonth();
        monthlyOrders[idx].total += 1;
        if (o.orderStatus === "DELIVERED") {
          monthlyOrders[idx].completed += 1;
        }
      }
    }

    let todayCustomers = 0;
    let monthCustomers = 0;
    let yearCustomers = 0;
    const monthlyUsers = MONTH_LABELS.map((m) => ({
      month: m,
      joined: 0,
    }));

    for (const c of customers) {
      if (c.createdAt >= yearStart) yearCustomers += 1;
      if (c.createdAt >= monthStart) monthCustomers += 1;
      if (c.createdAt >= todayStart) todayCustomers += 1;
      if (c.createdAt.getFullYear() === now.getFullYear()) {
        monthlyUsers[c.createdAt.getMonth()].joined += 1;
      }
    }

    const newOrdersCount = orders.filter((o) => o.orderStatus === "PENDING").length;
    const processingOrdersCount = orders.filter(
      (o) =>
        o.orderStatus === "CONFIRMED" ||
        o.orderStatus === "PREPARING" ||
        o.orderStatus === "READY_FOR_PICKUP"
    ).length;
    const outForDeliveryCount = orders.filter(
      (o) => o.orderStatus === "OUT_FOR_DELIVERY"
    ).length;

    return NextResponse.json({
      orderDetails: {
        today: todayBucket,
        month: monthBucket,
        year: yearBucket,
        allYears: allBucket,
      },
      customerDetails: {
        today: todayCustomers,
        month: monthCustomers,
        year: yearCustomers,
        total: customers.length,
        active: customers.filter((c) => c.isActive).length,
        pending: customers.filter((c) => !c.isActive).length,
      },
      badges: {
        newOrders: newOrdersCount,
        processingOrders: processingOrdersCount,
        outForDelivery: outForDeliveryCount,
        unreadMessages,
        pendingReservations,
        newEnquiries,
      },
      monthlyOrders,
      monthlyUsers,
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard." },
      { status: 500 }
    );
  }
}
