import { NextRequest, NextResponse } from "next/server";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin("menu.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
    }

    const body = await req.json();
    const updated = await prisma.menuCategory.update({
      where: { id: numericId },
      data: {
        ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
        ...(body.description !== undefined
          ? { description: String(body.description).trim() }
          : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl).trim() } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.status === "DRAFT" || body.status === "PUBLISHED"
          ? { status: body.status }
          : {}),
      },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "menu_category",
      recordId: updated.id,
      updatedValues: { name: updated.name, isActive: updated.isActive },
    });

    revalidatePublicSite();
    return NextResponse.json({ category: updated });
  } catch (error) {
    console.error("PATCH /api/admin/categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin("menu.delete");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { id } = await context.params;
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      return NextResponse.json({ error: "Invalid category ID." }, { status: 400 });
    }

    const itemCount = await prisma.menuItem.count({
      where: { categoryId: numericId },
    });
    if (itemCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete this category because it contains ${itemCount} menu item(s). Move or delete those dishes first.`,
        },
        { status: 409 }
      );
    }

    const deleted = await prisma.menuCategory.delete({ where: { id: numericId } });
    await logAdminActivity({
      admin: auth.admin,
      action: "DELETE",
      module: "menu_category",
      recordId: numericId,
      previousValues: { name: deleted.name },
    });

    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/categories/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
