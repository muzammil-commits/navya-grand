import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import {
  mapBanquetStatusToClient,
  mapOrderStatusToLabel,
  mapPaymentStatusToClient,
  mapReservationStatusToClient,
} from "@/lib/cms";
import { prisma } from "@/lib/prisma";
import type { PaymentMethod } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const auth = await requireAdmin("dashboard.view");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const fromParam = searchParams.get("from");
    const toParam = searchParams.get("to");

    const dateFilter: { gte?: Date; lte?: Date } = {};
    if (fromParam) {
      const d = new Date(fromParam);
      if (!Number.isNaN(d.getTime())) dateFilter.gte = d;
    }
    if (toParam) {
      const d = new Date(toParam);
      if (!Number.isNaN(d.getTime())) {
        d.setHours(23, 59, 59, 999);
        dateFilter.lte = d;
      }
    }

    const hasDateFilter = Boolean(dateFilter.gte || dateFilter.lte);
    const orderWhere = hasDateFilter ? { createdAt: dateFilter } : {};

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const [
      orders,
      recentOrderRows,
      todayOrdersList,
      totalCustomers,
      totalReservations,
      pendingReservations,
      totalBanquetEnquiries,
      newEnquiries,
      totalMenuItems,
      activeMenuItems,
      totalContactMessages,
      unreadContactMessages,
      recentReservations,
      recentEnquiries,
      recentMessages,
      recentActivities,
    ] = await Promise.all([
      prisma.order.findMany({
        where: orderWhere,
        select: {
          id: true,
          orderStatus: true,
          paymentStatus: true,
          totalAmount: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.findMany({
        where: orderWhere,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: todayStart } },
        select: { orderStatus: true, totalAmount: true },
      }),
      prisma.customer.count(),
      prisma.tableReservation.count(),
      prisma.tableReservation.count({ where: { status: "PENDING" } }),
      prisma.banquetEnquiry.count(),
      prisma.banquetEnquiry.count({ where: { status: "NEW" } }),
      prisma.menuItem.count(),
      prisma.menuItem.count({ where: { isAvailable: true, isPublished: true } }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { isRead: false } }),
      prisma.tableReservation.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.banquetEnquiry.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.contactMessage.findMany({
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const pendingOrders = orders.filter(
      (o) => o.orderStatus !== "DELIVERED" && o.orderStatus !== "CANCELLED"
    ).length;
    const completedOrders = orders.filter(
      (o) => o.orderStatus === "DELIVERED"
    ).length;

    const totalRevenue = orders
      .filter((o) => o.orderStatus !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const todayRevenue = todayOrdersList
      .filter((o) => o.orderStatus !== "CANCELLED")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    // Build 7-day chart data from real orders
    const chartMap = new Map<string, { date: string; orders: number; revenue: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      chartMap.set(key, { date: key, orders: 0, revenue: 0 });
    }
    for (const o of orders) {
      const key = o.createdAt.toISOString().slice(0, 10);
      const entry = chartMap.get(key);
      if (entry) {
        entry.orders += 1;
        if (o.orderStatus !== "CANCELLED") {
          entry.revenue = Math.round((entry.revenue + o.totalAmount) * 100) / 100;
        }
      }
    }

    return NextResponse.json({
      stats: {
        totalOrders: orders.length,
        todayOrders: todayOrdersList.length,
        pendingOrders,
        completedOrders,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        todayRevenue: Math.round(todayRevenue * 100) / 100,
        paidRevenue: Math.round(
          orders
            .filter((o) => o.paymentStatus === "PAID")
            .reduce((s, o) => s + o.totalAmount, 0) * 100
        ) / 100,
        totalCustomers,
        tableReservations: totalReservations,
        pendingReservations,
        banquetEnquiries: totalBanquetEnquiries,
        newEnquiries,
        totalProducts: totalMenuItems,
        totalMenuItems,
        activeMenuItems,
        contactMessages: totalContactMessages,
        unreadContactMessages,
      },
      chartSeries: Array.from(chartMap.values()),
      recentOrders: recentOrderRows.map((o) => ({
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
        createdAt: o.createdAt.toISOString(),
        updatedAt: o.updatedAt.toISOString(),
      })),
      recentReservations: recentReservations.map((r) => ({
        id: r.id,
        reservationRef: r.reservationRef,
        customerName: r.customerName,
        phone: r.phone,
        reservationDate: r.reservationDate,
        reservationTime: r.reservationTime,
        guestCount: r.guestCount,
        status: mapReservationStatusToClient(r.status),
        createdAt: r.createdAt.toISOString(),
      })),
      recentEnquiries: recentEnquiries.map((e) => ({
        id: e.id,
        enquiryRef: e.enquiryRef,
        customerName: e.customerName,
        phone: e.phone,
        eventType: e.eventType,
        eventDate: e.eventDate,
        guestCount: e.guestCount,
        status: mapBanquetStatusToClient(e.status),
        createdAt: e.createdAt.toISOString(),
      })),
      recentMessages: recentMessages.map((m) => ({
        id: m.id,
        name: m.name,
        phone: m.phone,
        subject: m.subject,
        status: m.status,
        isRead: m.isRead,
        createdAt: m.createdAt.toISOString(),
      })),
      recentActivities: recentActivities.map((a) => ({
        id: a.id,
        adminUsername: a.adminUsername,
        action: a.action,
        module: a.module,
        recordId: a.recordId,
        createdAt: a.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard analytics." },
      { status: 500 }
    );
  }
}
