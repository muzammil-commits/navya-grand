import { NextRequest, NextResponse } from "next/server";
import { ReservationStatus } from "@prisma/client";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { mapReservationStatusToClient } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function toPrismaReservationStatus(raw: string): ReservationStatus {
  const s = raw.trim().toUpperCase();
  if (s === "CONFIRMED") return "CONFIRMED";
  if (s === "REJECTED") return "REJECTED";
  if (s === "COMPLETED") return "COMPLETED";
  if (s === "CANCELLED") return "CANCELLED";
  return "PENDING";
}

export async function GET() {
  const auth = await requireAdmin("reservations.read");
  if (auth.errorResponse) return auth.errorResponse;

  const rows = await prisma.tableReservation.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    reservations: rows.map((r) => ({
      id: r.id,
      reservationRef: r.reservationRef,
      customerName: r.customerName,
      phone: r.phone,
      email: r.email || "",
      reservationDate: r.reservationDate,
      reservationTime: r.reservationTime,
      guestCount: r.guestCount,
      specialRequests: r.specialRequests || "",
      internalNotes: r.internalNotes || "",
      status: mapReservationStatusToClient(r.status),
      rawStatus: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin("reservations.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid reservation ID." }, { status: 400 });
    }

    const existing = await prisma.tableReservation.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Reservation not found." }, { status: 404 });
    }

    const nextStatus = body.status
      ? toPrismaReservationStatus(String(body.status))
      : undefined;

    const updated = await prisma.tableReservation.update({
      where: { id },
      data: {
        ...(nextStatus ? { status: nextStatus } : {}),
        ...(body.reservationDate ? { reservationDate: String(body.reservationDate) } : {}),
        ...(body.reservationTime ? { reservationTime: String(body.reservationTime) } : {}),
        ...(body.guestCount !== undefined ? { guestCount: Number(body.guestCount) } : {}),
        ...(body.internalNotes !== undefined
          ? { internalNotes: String(body.internalNotes).trim() }
          : {}),
      },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "table_reservation",
      recordId: updated.id,
      previousValues: { status: existing.status },
      updatedValues: { status: updated.status, guestCount: updated.guestCount },
    });

    return NextResponse.json({
      success: true,
      reservation: {
        ...updated,
        status: mapReservationStatusToClient(updated.status),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/reservations error:", error);
    return NextResponse.json({ error: "Failed to update reservation." }, { status: 500 });
  }
}
