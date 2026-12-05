import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(150),
  phone: z.string().trim().min(10, "Please provide a valid phone number.").max(25),
  email: z.string().trim().email("Please enter a valid email address.").or(z.literal("")).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(5, "Please enter a message (at least 5 characters).").max(2000),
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
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form submission." },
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

    const saved = await prisma.$transaction(async (tx) => {
      const msg = await tx.contactMessage.create({
        data: {
          name: data.name,
          phone: data.phone,
          email: data.email || null,
          subject: data.subject || "General Enquiry",
          message: data.message,
          status: "UNREAD",
          isRead: false,
        },
      });

      await tx.notificationRecord.create({
        data: {
          type: "CONTACT",
          title: `New Contact Message from ${data.name}`,
          message: data.subject || data.message.slice(0, 120),
          linkHref: "/admin",
        },
      });

      return msg;
    });

    return NextResponse.json(
      {
        contact: {
          id: saved.id,
          name: saved.name,
          phone: saved.phone,
          email: saved.email || "",
          subject: saved.subject,
          message: saved.message,
          createdAt: saved.createdAt.toISOString(),
        },
        message: "Thank you for contacting Navya Grand. We will respond shortly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/contact error:", error);
    return NextResponse.json(
      { error: "Failed to submit contact message." },
      { status: 500 }
    );
  }
}
