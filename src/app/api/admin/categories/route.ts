import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logAdminActivity, requireAdmin } from "@/lib/auth";
import { revalidatePublicSite } from "@/lib/cms";
import { prisma } from "@/lib/prisma";

const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(150),
  description: z.string().trim().max(1000).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default("/images/dishes/andhra-thali.png"),
  sortOrder: z.coerce.number().int().optional().default(50),
});

export async function GET() {
  const auth = await requireAdmin("menu.read");
  if (auth.errorResponse) return auth.errorResponse;

  const categories = await prisma.menuCategory.findMany({
    include: { _count: { select: { items: true } } },
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
  });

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
      itemCount: c._count.items,
    })),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin("menu.write");
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const raw = await req.json();
    const parsed = categorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category data." },
        { status: 400 }
      );
    }

    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const existing = await prisma.menuCategory.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: "A category with this name already exists." },
        { status: 409 }
      );
    }

    const created = await prisma.menuCategory.create({
      data: {
        slug,
        name: parsed.data.name,
        description: parsed.data.description,
        imageUrl: parsed.data.imageUrl,
        sortOrder: parsed.data.sortOrder,
      },
    });

    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE",
      module: "menu_category",
      recordId: created.id,
      updatedValues: { name: created.name, slug: created.slug },
    });

    revalidatePublicSite();
    return NextResponse.json({ category: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/categories error:", error);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
