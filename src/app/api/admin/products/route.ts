import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const productSchema = z.object({
  name: z.string().trim().min(2, "Dish name is required.").max(200),
  teluguName: z.string().trim().max(200).nullable().optional(),
  description: z.string().trim().max(2000).optional().default(""),
  price: z.coerce.number().positive("Price must be greater than 0."),
  discountedPrice: z.coerce.number().positive().nullable().optional(),
  categorySlug: z.string().trim().min(1, "Category is required."),
  vegType: z.enum(["veg", "non-veg"]).default("non-veg"),
  spiceLevel: z.enum(["mild", "medium", "spicy"]).nullable().optional(),
  portionSize: z.string().trim().max(100).nullable().optional(),
  imageUrl: z.string().trim().min(1).max(500).default("/images/dishes/chicken-biryani.png"),
  isAvailable: z.boolean().default(true),
  isSignature: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  variants: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(100),
        price: z.coerce.number().positive(),
      })
    )
    .optional()
    .default([]),
});

export async function GET(req: NextRequest) {
  const auth = await requireAdmin("menu.read");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("q") || "").trim();
    const categorySlug = (searchParams.get("category") || "").trim();
    const vegFilter = (searchParams.get("vegType") || "").trim();

    const [categories, items] = await Promise.all([
      prisma.menuCategory.findMany({
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.menuItem.findMany({
        where: {
          ...(search
            ? {
                OR: [
                  { name: { contains: search } },
                  { description: { contains: search } },
                ],
              }
            : {}),
          ...(categorySlug ? { category: { slug: categorySlug } } : {}),
          ...(vegFilter === "veg"
            ? { vegType: "VEG" }
            : vegFilter === "non-veg"
              ? { vegType: "NON_VEG" }
              : {}),
        },
        include: {
          category: true,
          variants: { orderBy: { sortOrder: "asc" } },
        },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);

    return NextResponse.json({
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description,
        imageUrl: c.imageUrl,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        status: c.status,
      })),
      products: items.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        teluguName: r.teluguName,
        description: r.description,
        price: r.price,
        discountedPrice: r.discountedPrice,
        categorySlug: r.category.slug,
        vegType: r.vegType === "VEG" ? "veg" : "non-veg",
        imageUrl: r.imageUrl,
        isAvailable: r.isAvailable,
        isSignature: r.isSignature,
        isFeatured: r.isFeatured,
        isPublished: r.isPublished,
        portionSize: r.portionSize,
        variants: r.variants.map((v) => ({ label: v.label, price: v.price })),
        spiceLevel:
          r.spiceLevel === "MILD"
            ? "mild"
            : r.spiceLevel === "MEDIUM"
              ? "medium"
              : r.spiceLevel === "SPICY"
                ? "spicy"
                : null,
        sortOrder: r.sortOrder,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to load products." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin("menu.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = productSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid menu item data." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const category = await prisma.menuCategory.findUnique({
      where: { slug: data.categorySlug },
    });
    if (!category) {
      return NextResponse.json(
        { error: "Selected category was not found." },
        { status: 400 }
      );
    }

    let slug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const existingSlug = await prisma.menuItem.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await prisma.$transaction(async (tx) => {
      const item = await tx.menuItem.create({
        data: {
          slug,
          name: data.name,
          teluguName: data.teluguName || null,
          description: data.description,
          categoryId: category.id,
          price: data.price,
          discountedPrice: data.discountedPrice ?? null,
          vegType: data.vegType === "veg" ? "VEG" : "NON_VEG",
          spiceLevel:
            data.spiceLevel === "mild"
              ? "MILD"
              : data.spiceLevel === "medium"
                ? "MEDIUM"
                : data.spiceLevel === "spicy"
                  ? "SPICY"
                  : null,
          portionSize: data.portionSize || data.variants[0]?.label || "Standard",
          imageUrl: data.imageUrl,
          isSignature: data.isSignature,
          isFeatured: data.isFeatured || data.isSignature,
          isAvailable: data.isAvailable,
          isPublished: data.isPublished,
          sortOrder: 100,
          variants: {
            create: data.variants.map((v, idx) => ({
              label: v.label,
              price: v.price,
              sortOrder: idx + 1,
            })),
          },
        },
        include: { category: true, variants: true },
      });

      if (item.isSignature || item.isFeatured) {
        await tx.featuredDish.create({
          data: {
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
      action: "CREATE",
      module: "menu_item",
      recordId: created.id,
      updatedValues: { name: created.name, price: created.price, category: category.slug },
    });

    revalidatePublicSite();

    return NextResponse.json(
      {
        product: {
          id: created.id,
          slug: created.slug,
          name: created.name,
          description: created.description,
          price: created.price,
          categorySlug: created.category.slug,
          vegType: created.vegType === "VEG" ? "veg" : "non-veg",
          imageUrl: created.imageUrl,
          isAvailable: created.isAvailable,
          isSignature: created.isSignature,
          variants: created.variants.map((v) => ({ label: v.label, price: v.price })),
          spiceLevel: data.spiceLevel ?? null,
          sortOrder: created.sortOrder,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "Failed to create menu item." },
      { status: 500 }
    );
  }
}

// Bulk availability update
export async function PATCH(req: NextRequest) {
  const auth = await requireAdmin("menu.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const ids = Array.isArray(body.ids)
      ? body.ids.map(Number).filter((n: number) => Number.isInteger(n) && n > 0)
      : [];
    const isAvailable = Boolean(body.isAvailable);

    if (ids.length === 0) {
      return NextResponse.json({ error: "No menu item IDs provided." }, { status: 400 });
    }

    await prisma.menuItem.updateMany({
      where: { id: { in: ids } },
      data: { isAvailable },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "BULK_AVAILABILITY",
      module: "menu_item",
      updatedValues: { ids, isAvailable },
    });

    revalidatePublicSite();
    return NextResponse.json({ success: true, updatedCount: ids.length });
  } catch (error) {
    console.error("PATCH /api/admin/products error:", error);
    return NextResponse.json({ error: "Bulk update failed." }, { status: 500 });
  }
}
