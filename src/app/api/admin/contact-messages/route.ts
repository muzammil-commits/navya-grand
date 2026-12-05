import { NextRequest, NextResponse } from "next/server";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAdmin("messages.read");
  if (auth.errorResponse) return auth.errorResponse;

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ messages });
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin("messages.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
    }

    const updated = await prisma.contactMessage.update({
      where: { id },
      data: {
        ...(body.isRead !== undefined ? { isRead: Boolean(body.isRead) } : {}),
        ...(body.isArchived !== undefined ? { isArchived: Boolean(body.isArchived) } : {}),
        ...(body.status ? { status: body.status } : {}),
        ...(body.replyNote !== undefined
          ? {
              replyNote: String(body.replyNote).trim(),
              repliedAt: new Date(),
              status: "REPLIED",
              isRead: true,
            }
          : {}),
      },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "contact_message",
      recordId: updated.id,
      updatedValues: { status: updated.status, isRead: updated.isRead, isArchived: updated.isArchived },
    });

    return NextResponse.json({ message: updated });
  } catch (error) {
    console.error("PATCH /api/admin/contact-messages error:", error);
    return NextResponse.json({ error: "Failed to update message." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdmin("messages.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid message ID." }, { status: 400 });
    }

    await prisma.contactMessage.delete({ where: { id } });
    await logAdminActivity({
      admin: auth.admin,
      action: "DELETE",
      module: "contact_message",
      recordId: id,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/contact-messages error:", error);
    return NextResponse.json({ error: "Failed to delete message." }, { status: 500 });
  }
}
