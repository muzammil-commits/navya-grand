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
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const existing = await prisma.menuItem.findUnique({
      where: { id: numericId },
      include: { category: true, variants: true },
    });
    if (!existing) {
      return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
    }

    const body = await req.json();
    let categoryId = existing.categoryId;
    if (body.categorySlug) {
      const cat = await prisma.menuCategory.findUnique({
        where: { slug: String(body.categorySlug) },
      });
      if (!cat) {
        return NextResponse.json({ error: "Category not found." }, { status: 400 });
      }
      categoryId = cat.id;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.variants)) {
        await tx.menuVariant.deleteMany({ where: { menuItemId: numericId } });
        for (let i = 0; i < body.variants.length; i++) {
          const v = body.variants[i];
          if (v?.label && Number(v.price) > 0) {
            await tx.menuVariant.create({
              data: {
                menuItemId: numericId,
                label: String(v.label).trim(),
                price: Number(v.price),
                sortOrder: i + 1,
              },
            });
          }
        }
      }

      const item = await tx.menuItem.update({
        where: { id: numericId },
        data: {
          ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
          ...(body.teluguName !== undefined
            ? { teluguName: body.teluguName ? String(body.teluguName).trim() : null }
            : {}),
          ...(body.description !== undefined
            ? { description: String(body.description).trim() }
            : {}),
          ...(body.price !== undefined && Number(body.price) > 0
            ? { price: Number(body.price) }
            : {}),
          ...(body.discountedPrice !== undefined
            ? {
                discountedPrice:
                  body.discountedPrice !== null && Number(body.discountedPrice) > 0
                    ? Number(body.discountedPrice)
                    : null,
              }
            : {}),
          categoryId,
          ...(body.vegType === "veg" || body.vegType === "non-veg"
            ? { vegType: body.vegType === "veg" ? "VEG" : "NON_VEG" }
            : {}),
          ...(body.spiceLevel !== undefined
            ? {
                spiceLevel:
                  body.spiceLevel === "mild"
                    ? "MILD"
                    : body.spiceLevel === "medium"
                      ? "MEDIUM"
                      : body.spiceLevel === "spicy"
                        ? "SPICY"
                        : null,
              }
            : {}),
          ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl).trim() } : {}),
          ...(body.isAvailable !== undefined ? { isAvailable: Boolean(body.isAvailable) } : {}),
          ...(body.isSignature !== undefined ? { isSignature: Boolean(body.isSignature) } : {}),
          ...(body.isFeatured !== undefined ? { isFeatured: Boolean(body.isFeatured) } : {}),
          ...(body.isPublished !== undefined ? { isPublished: Boolean(body.isPublished) } : {}),
          ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        },
        include: { category: true, variants: { orderBy: { sortOrder: "asc" } } },
      });

      if (item.isSignature || item.isFeatured) {
        await tx.featuredDish.upsert({
          where: { menuItemId: item.id },
          update: {
            title: item.name,
            description: item.description,
            imageUrl: item.imageUrl,
            isActive: item.isAvailable && item.isPublished,
          },
          create: {
            menuItemId: item.id,
            title: item.name,
            description: item.description,
            imageUrl: item.imageUrl,
            badge: item.isSignature ? "Signature Dish" : "Featured",
            sortOrder: 50,
          },
        });
      }

      return item;
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module: "menu_item",
      recordId: updated.id,
      previousValues: { name: existing.name, price: existing.price, isAvailable: existing.isAvailable },
      updatedValues: { name: updated.name, price: updated.price, isAvailable: updated.isAvailable },
    });

    revalidatePublicSite();

    return NextResponse.json({
      product: {
        id: updated.id,
        slug: updated.slug,
        name: updated.name,
        teluguName: updated.teluguName,
        description: updated.description,
        price: updated.price,
        categorySlug: updated.category.slug,
        vegType: updated.vegType === "VEG" ? "veg" : "non-veg",
        imageUrl: updated.imageUrl,
        isAvailable: updated.isAvailable,
        isSignature: updated.isSignature,
        isFeatured: updated.isFeatured,
        isPublished: updated.isPublished,
        variants: updated.variants.map((v) => ({ label: v.label, price: v.price })),
        spiceLevel:
          updated.spiceLevel === "MILD"
            ? "mild"
            : updated.spiceLevel === "MEDIUM"
              ? "medium"
              : updated.spiceLevel === "SPICY"
                ? "spicy"
                : null,
        sortOrder: updated.sortOrder,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  return PATCH(req, context);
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
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const existing = await prisma.menuItem.findUnique({ where: { id: numericId } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    await prisma.menuItem.delete({ where: { id: numericId } });

    await logAdminActivity({
      admin: auth.admin,
      action: "DELETE",
      module: "menu_item",
      recordId: numericId,
      previousValues: { name: existing.name, slug: existing.slug },
    });

    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete menu item." }, { status: 500 });
  }
}
