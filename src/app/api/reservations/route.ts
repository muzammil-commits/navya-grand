import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateReference } from "@/lib/auth";
import { mapReservationStatusToClient } from "@/lib/cms";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const reservationSchema = z.object({
  customerName: z.string().trim().min(2, "Please provide your full name.").max(150),
  phone: z.string().trim().min(10, "Please provide a valid 10-digit phone number.").max(25),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional(),
  reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please select a valid reservation date."),
  reservationTime: z.string().trim().min(1, "Please choose a preferred dining time.").max(20),
  guestCount: z.coerce
    .number()
    .int()
    .min(1, "Guest count must be at least 1.")
    .max(40, "Guest count must be between 1 and 40 for table reservations. For larger events, please submit a Banquet Enquiry."),
  specialRequests: z.string().trim().max(500).optional(),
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
    const parsed = reservationSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid reservation request." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const digits = data.phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      return NextResponse.json(
        { error: "Please provide a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    if (data.reservationDate < todayStr) {
      return NextResponse.json(
        { error: "Reservation date cannot be in the past." },
        { status: 400 }
      );
    }

    // Prevent duplicate reservation for same phone + date + time
    const duplicate = await prisma.tableReservation.findFirst({
      where: {
        phone: data.phone,
        reservationDate: data.reservationDate,
        reservationTime: data.reservationTime,
        status: { in: ["PENDING", "CONFIRMED"] },
      },
    });
    if (duplicate) {
      return NextResponse.json(
        {
          error: `You already have an active reservation (${duplicate.reservationRef}) for this date and time.`,
        },
        { status: 409 }
      );
    }

    const reservationRef = generateReference("TBL");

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

      const reservation = await tx.tableReservation.create({
        data: {
          reservationRef,
          customerId: customer.id,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email || null,
          reservationDate: data.reservationDate,
          reservationTime: data.reservationTime,
          guestCount: data.guestCount,
          specialRequests: data.specialRequests || null,
          status: "PENDING",
        },
      });

      await tx.notificationRecord.create({
        data: {
          type: "RESERVATION",
          title: `New Table Reservation ${reservationRef}`,
          message: `${data.customerName} requested a table for ${data.guestCount} guests on ${data.reservationDate} at ${data.reservationTime}.`,
          linkHref: "/admin",
        },
      });

      return reservation;
    });

    return NextResponse.json(
      {
        reservation: {
          id: created.id,
          reservationRef: created.reservationRef,
          customerName: created.customerName,
          phone: created.phone,
          email: created.email || "",
          reservationDate: created.reservationDate,
          reservationTime: created.reservationTime,
          guestCount: created.guestCount,
          specialRequests: created.specialRequests || "",
          status: mapReservationStatusToClient(created.status),
          createdAt: created.createdAt.toISOString(),
        },
        message:
          "Reservation request received. Our hospitality desk will call you shortly to confirm table availability.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/reservations error:", error);
    return NextResponse.json(
      { error: "Unable to submit table reservation request." },
      { status: 500 }
    );
  }
}
