import { NextRequest, NextResponse } from "next/server";
import { PublishStatus } from "@prisma/client";
import { hashPassword, logAdminActivity, requireAdmin } from "@/lib/auth";
import { revalidatePublicSite, safeJsonParse } from "@/lib/cms";
import { prisma } from "@/lib/prisma";
import { deleteMediaAssetSafely } from "@/lib/storage";

export const dynamic = "force-dynamic";

function slugify(val: string): string {
  const base = val
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${base || "item"}-${Date.now().toString().slice(-4)}`;
}

function getPermissionForModule(module: string, isWrite: boolean): string {
  switch (module) {
    case "gallery-categories":
    case "gallery-images":
      return isWrite ? "gallery.write" : "gallery.read";
    case "hygiene-standards":
    case "hygiene-pillars":
      return isWrite ? "hygiene.write" : "hygiene.read";
    case "testimonials":
      return isWrite ? "testimonials.write" : "testimonials.read";
    case "banquet-halls":
    case "banquet-packages":
    case "banquet-showcase":
      return isWrite ? "banquet.write" : "banquet.read";
    case "contact":
    case "delivery":
      return isWrite ? "settings.write" : "cms.read";
    case "media":
      return isWrite ? "media.delete" : "cms.read";
    case "activity-logs":
      return "logs.view";
    case "users":
    case "roles":
      return "users.manage";
    case "customers":
      return "orders.read";
    default:
      return isWrite ? "cms.write" : "cms.read";
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const auth = await requireAdmin(getPermissionForModule(module, false));
  if (auth.errorResponse) return auth.errorResponse;

  try {
    switch (module) {
      case "hero-slides":
        return NextResponse.json({
          items: await prisma.homeHeroSlide.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        });
      case "services": {
        const rows = await prisma.homeService.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
        return NextResponse.json({
          items: rows.map((r) => ({ ...r, highlights: safeJsonParse<string[]>(r.highlightsJson, []) })),
        });
      }
      case "about": {
        const [about, pillars] = await Promise.all([
          prisma.aboutContent.findFirst({ orderBy: { id: "asc" } }),
          prisma.culinaryPillar.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        ]);
        return NextResponse.json({ about, pillars });
      }
      case "pillars":
        return NextResponse.json({
          items: await prisma.culinaryPillar.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        });
      case "hygiene-standards": {
        const rows = await prisma.hygieneStandard.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
        return NextResponse.json({
          items: rows.map((r) => ({ ...r, checklist: safeJsonParse<string[]>(r.checklistJson, []) })),
        });
      }
      case "hygiene-pillars": {
        const rows = await prisma.hygienePillar.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
        return NextResponse.json({
          items: rows.map((r) => ({ ...r, points: safeJsonParse<string[]>(r.pointsJson, []) })),
        });
      }
      case "testimonials":
        return NextResponse.json({
          items: await prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        });
      case "gallery-categories":
        return NextResponse.json({
          items: await prisma.galleryCategory.findMany({
            include: { _count: { select: { images: true } } },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          }),
        });
      case "gallery-images":
        return NextResponse.json({
          items: await prisma.galleryImage.findMany({
            include: { category: true },
            orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          }),
        });
      case "banquet-halls": {
        const rows = await prisma.banquetHall.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
        return NextResponse.json({
          items: rows.map((r) => ({ ...r, features: safeJsonParse<string[]>(r.featuresJson, []) })),
        });
      }
      case "banquet-packages": {
        const rows = await prisma.banquetPackage.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
        return NextResponse.json({
          items: rows.map((r) => ({ ...r, features: safeJsonParse<string[]>(r.featuresJson, []) })),
        });
      }
      case "banquet-showcase": {
        const setting = await prisma.siteSetting.findUnique({ where: { key: "banquet_showcase" } });
        return NextResponse.json({
          setting: setting ? safeJsonParse(setting.valueJson, {}) : {},
        });
      }
      case "veg-thali": {
        const setting = await prisma.siteSetting.findUnique({ where: { key: "veg_thali_section" } });
        return NextResponse.json({
          setting: setting
            ? { ...safeJsonParse<Record<string, unknown>>(setting.valueJson, {}), imageUrl: setting.imageUrl }
            : {},
        });
      }
      case "contact":
        return NextResponse.json({
          contact: await prisma.contactInformation.findFirst({ orderBy: { id: "asc" } }),
        });
      case "delivery": {
        const d = await prisma.deliveryConfig.findFirst({ orderBy: { id: "asc" } });
        return NextResponse.json({
          delivery: d ? { ...d, supportedPincodes: safeJsonParse<string[]>(d.supportedPincodesJson, []) } : null,
        });
      }
      case "navigation":
        return NextResponse.json({
          items: await prisma.navigationItem.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        });
      case "footer":
        return NextResponse.json({
          footer: await prisma.footerSetting.findFirst({ orderBy: { id: "asc" } }),
        });
      case "pages":
        return NextResponse.json({
          items: await prisma.websitePage.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
        });
      case "media":
        return NextResponse.json({
          items: await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
        });
      case "activity-logs":
        return NextResponse.json({
          items: await prisma.activityLog.findMany({ orderBy: { createdAt: "desc" }, take: 150 }),
        });
      case "customers": {
        const list = await prisma.customer.findMany({
          include: {
            orders: { select: { totalAmount: true, orderStatus: true } },
            _count: { select: { orders: true, reservations: true, enquiries: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 300,
        });
        return NextResponse.json({
          items: list.map((c) => ({
            id: c.id,
            name: c.name,
            phone: c.phone,
            email: c.email || "",
            isActive: c.isActive,
            defaultAddress: c.defaultAddress || "",
            defaultCity: c.defaultCity || "Guntur",
            ordersCount: c._count.orders,
            totalSpent: Math.round(
              c.orders
                .filter((o) => o.orderStatus !== "CANCELLED")
                .reduce((s, o) => s + o.totalAmount, 0) * 100
            ) / 100,
            createdAt: c.createdAt.toISOString(),
          })),
        });
      }
      case "coupons":
        return NextResponse.json({
          items: await prisma.coupon.findMany({ orderBy: { id: "desc" } }),
        });
      case "service-areas":
        return NextResponse.json({
          items: await prisma.serviceArea.findMany({ orderBy: { id: "asc" } }),
        });
      case "item-reports": {
        const items = await prisma.menuItem.findMany({
          include: {
            category: { select: { name: true } },
            _count: { select: { orderItems: true } },
          },
          orderBy: { id: "asc" },
        });
        return NextResponse.json({
          items: items
            .map((i) => ({
              id: i.id,
              categoryName: i.category.name,
              itemName: i.name,
              itemCost: i.discountedPrice ?? i.price,
              timesOrdered: i._count.orderItems,
            }))
            .sort((a, b) => b.timesOrdered - a.timesOrdered),
        });
      }
      case "users":
        return NextResponse.json({
          items: await prisma.adminUser.findMany({
            select: {
              id: true,
              username: true,
              email: true,
              fullName: true,
              isActive: true,
              lastLoginAt: true,
              createdAt: true,
              role: { select: { id: true, slug: true, name: true } },
            },
            orderBy: { id: "asc" },
          }),
          roles: await prisma.adminRole.findMany({ orderBy: { id: "asc" } }),
        });
      default:
        return NextResponse.json({ error: "Unknown CMS module." }, { status: 404 });
    }
  } catch (error) {
    console.error(`GET /api/admin/cms/${module} error:`, error);
    return NextResponse.json({ error: "Failed to load module data." }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const auth = await requireAdmin(getPermissionForModule(module, true));
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const status: PublishStatus = body.status === "DRAFT" ? "DRAFT" : "PUBLISHED";
    let created: unknown = null;

    switch (module) {
      case "hero-slides":
        created = await prisma.homeHeroSlide.create({
          data: {
            slug: slugify(String(body.title || "slide")),
            eyebrow: String(body.eyebrow || "").trim(),
            title: String(body.title || "").trim(),
            subtitle: String(body.subtitle || "").trim(),
            description: String(body.description || "").trim(),
            imageUrl: String(body.imageUrl || "/images/hero/hero-desktop-biryani.png"),
            mobileImageUrl: String(body.mobileImageUrl || body.imageUrl || "/images/hero/hero-mobile-biryani.png"),
            ctaPrimaryLabel: String(body.ctaPrimaryLabel || "Order Online"),
            ctaPrimaryHref: String(body.ctaPrimaryHref || "/order-now"),
            ctaSecondaryLabel: String(body.ctaSecondaryLabel || "Book a Table"),
            ctaSecondaryHref: String(body.ctaSecondaryHref || "/book-a-table"),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "services":
        created = await prisma.homeService.create({
          data: {
            slug: slugify(String(body.title || "service")),
            title: String(body.title || "").trim(),
            description: String(body.description || "").trim(),
            fullDescription: String(body.fullDescription || body.description || "").trim(),
            highlightsJson: JSON.stringify(Array.isArray(body.highlights) ? body.highlights : []),
            imageUrl: String(body.imageUrl || "/images/spaces/fine-dining.png"),
            iconName: String(body.iconName || "utensils"),
            actionLabel: String(body.actionLabel || "Explore"),
            actionHref: String(body.actionHref || "/menu"),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "pillars":
        created = await prisma.culinaryPillar.create({
          data: {
            slug: slugify(String(body.title || "pillar")),
            title: String(body.title || "").trim(),
            description: String(body.description || "").trim(),
            icon: String(body.icon || "gem"),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "hygiene-standards":
        created = await prisma.hygieneStandard.create({
          data: {
            slug: slugify(String(body.title || "hygiene")),
            title: String(body.title || "").trim(),
            description: String(body.description || "").trim(),
            badge: String(body.badge || "Certified Protocol"),
            frequency: String(body.frequency || "Daily"),
            checklistJson: JSON.stringify(Array.isArray(body.checklist) ? body.checklist : []),
            iconName: String(body.iconName || "sparkles"),
            imageUrl: String(body.imageUrl || "/images/hygiene/kitchen-hygiene.png"),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "testimonials":
        created = await prisma.testimonial.create({
          data: {
            slug: slugify(String(body.title || "review")),
            title: String(body.title || "").trim(),
            role: String(body.role || "Verified Guest").trim(),
            description: String(body.description || "").trim(),
            rating: Math.min(5, Math.max(1, Number(body.rating || 5))),
            isSample: Boolean(body.isSample),
            isApproved: body.isApproved !== false,
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "gallery-categories":
        created = await prisma.galleryCategory.create({
          data: {
            slug: slugify(String(body.title || "category")),
            title: String(body.title || "").trim(),
            description: body.description ? String(body.description).trim() : null,
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "gallery-images":
        created = await prisma.galleryImage.create({
          data: {
            slug: slugify(String(body.title || "photo")),
            title: String(body.title || "").trim(),
            description: body.description ? String(body.description).trim() : null,
            imageUrl: String(body.imageUrl || "").trim(),
            categoryId: Number(body.categoryId),
            sortOrder: Number(body.sortOrder || 50),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "banquet-halls":
        created = await prisma.banquetHall.create({
          data: {
            slug: slugify(String(body.title || "hall")),
            title: String(body.title || "").trim(),
            capacity: Number(body.capacity || 100),
            capacityLabel: String(body.capacityLabel || `${body.capacity || 100} Guests`),
            description: String(body.description || "").trim(),
            featuresJson: JSON.stringify(Array.isArray(body.features) ? body.features : []),
            imageUrl: String(body.imageUrl || "/images/spaces/banquet-hall.jpg"),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "banquet-packages":
        created = await prisma.banquetPackage.create({
          data: {
            slug: slugify(String(body.title || "package")),
            title: String(body.title || "").trim(),
            description: body.description ? String(body.description).trim() : null,
            pricePerPlate: Number(body.pricePerPlate || 500),
            priceLabel: String(body.priceLabel || `${body.pricePerPlate || 500}/- Per Plate`),
            badge: String(body.badge || "Banquet Plan"),
            isHighlighted: Boolean(body.isHighlighted),
            imageUrl: String(body.imageUrl || "/images/banquet/menu-standard-veg.jpg"),
            featuresJson: JSON.stringify(Array.isArray(body.features) ? body.features : []),
            sortOrder: Number(body.sortOrder || 10),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "navigation":
        created = await prisma.navigationItem.create({
          data: {
            title: String(body.title || "").trim(),
            href: String(body.href || "/").trim(),
            location: body.location === "FOOTER_QUICK" || body.location === "FOOTER_POPULAR" ? body.location : "HEADER",
            sortOrder: Number(body.sortOrder || 20),
            isActive: body.isActive !== false,
            status,
          },
        });
        break;
      case "customers": {
        const name = String(body.name || "").trim();
        const phone = String(body.phone || "").trim();
        if (name.length < 2 || phone.length < 10) {
          return NextResponse.json(
            { error: "Customer name and 10-digit phone are required." },
            { status: 400 }
          );
        }
        created = await prisma.customer.upsert({
          where: { phone },
          update: {
            name,
            email: body.email ? String(body.email).trim() : null,
            isActive: body.isActive !== false,
            defaultAddress: body.defaultAddress ? String(body.defaultAddress).trim() : null,
          },
          create: {
            name,
            phone,
            email: body.email ? String(body.email).trim() : null,
            isActive: body.isActive !== false,
            defaultAddress: body.defaultAddress ? String(body.defaultAddress).trim() : null,
            defaultCity: "Guntur",
            defaultPincode: "522007",
          },
        });
        break;
      }
      case "coupons":
        created = await prisma.coupon.create({
          data: {
            code: String(body.code || "").trim().toUpperCase(),
            discountText: String(body.discountText || "10%").trim(),
            category: String(body.category || "All").trim(),
            minOrder: Number(body.minOrder || 100),
            usageLimit: Number(body.usageLimit || 1000),
            validRange: String(body.validRange || "2026-01-01 - 2026-12-31").trim(),
            isActive: body.isActive !== false,
          },
        });
        break;
      case "service-areas":
        created = await prisma.serviceArea.create({
          data: {
            branchName: String(body.branchName || "Vidyanagar").trim(),
            areaName: String(body.areaName || "").trim(),
            minOrder: Number(body.minOrder || 300),
            isActive: true,
          },
        });
        break;
      case "users": {
        const username = String(body.username || "").trim();
        const password = String(body.password || "");
        if (username.length < 3 || password.length < 8) {
          return NextResponse.json(
            { error: "Username (3+ chars) and password (8+ chars) are required." },
            { status: 400 }
          );
        }
        created = await prisma.adminUser.create({
          data: {
            username,
            fullName: String(body.fullName || username).trim(),
            email: body.email ? String(body.email).trim() : null,
            passwordHash: await hashPassword(password),
            roleId: Number(body.roleId),
            isActive: true,
          },
          select: { id: true, username: true, fullName: true, roleId: true, isActive: true },
        });
        break;
      }
      default:
        return NextResponse.json({ error: "Create not supported for this module." }, { status: 400 });
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "CREATE",
      module,
      updatedValues: body,
    });

    revalidatePublicSite();
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (error) {
    console.error(`POST /api/admin/cms/${module} error:`, error);
    return NextResponse.json({ error: "Failed to create record." }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const auth = await requireAdmin(getPermissionForModule(module, true));
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const id = Number(body.id);
    let updated: unknown = null;

    switch (module) {
      case "hero-slides":
        updated = await prisma.homeHeroSlide.update({
          where: { id },
          data: {
            ...(body.eyebrow !== undefined ? { eyebrow: String(body.eyebrow) } : {}),
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.subtitle !== undefined ? { subtitle: String(body.subtitle) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(body.mobileImageUrl !== undefined ? { mobileImageUrl: String(body.mobileImageUrl) } : {}),
            ...(body.ctaPrimaryLabel !== undefined ? { ctaPrimaryLabel: String(body.ctaPrimaryLabel) } : {}),
            ...(body.ctaPrimaryHref !== undefined ? { ctaPrimaryHref: String(body.ctaPrimaryHref) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "services":
        updated = await prisma.homeService.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.fullDescription !== undefined ? { fullDescription: String(body.fullDescription) } : {}),
            ...(Array.isArray(body.highlights) ? { highlightsJson: JSON.stringify(body.highlights) } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(body.actionLabel !== undefined ? { actionLabel: String(body.actionLabel) } : {}),
            ...(body.actionHref !== undefined ? { actionHref: String(body.actionHref) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "about": {
        const existing = await prisma.aboutContent.findFirst({ orderBy: { id: "asc" } });
        if (existing) {
          updated = await prisma.aboutContent.update({
            where: { id: existing.id },
            data: {
              ...(body.title !== undefined ? { title: String(body.title) } : {}),
              ...(body.description !== undefined ? { description: String(body.description) } : {}),
              ...(body.extendedStory !== undefined ? { extendedStory: String(body.extendedStory) } : {}),
              ...(body.heritageYears !== undefined ? { heritageYears: String(body.heritageYears) } : {}),
              ...(body.locationLabel !== undefined ? { locationLabel: String(body.locationLabel) } : {}),
              ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
              ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
            },
          });
        }
        break;
      }
      case "pillars":
        updated = await prisma.culinaryPillar.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.icon !== undefined ? { icon: String(body.icon) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "hygiene-standards":
        updated = await prisma.hygieneStandard.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.badge !== undefined ? { badge: String(body.badge) } : {}),
            ...(body.frequency !== undefined ? { frequency: String(body.frequency) } : {}),
            ...(Array.isArray(body.checklist) ? { checklistJson: JSON.stringify(body.checklist) } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "testimonials":
        updated = await prisma.testimonial.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.role !== undefined ? { role: String(body.role) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(body.rating !== undefined ? { rating: Number(body.rating) } : {}),
            ...(body.isApproved !== undefined ? { isApproved: Boolean(body.isApproved) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "gallery-categories":
        updated = await prisma.galleryCategory.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "gallery-images":
        updated = await prisma.galleryImage.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(body.categoryId !== undefined ? { categoryId: Number(body.categoryId) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "banquet-halls":
        updated = await prisma.banquetHall.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.capacity !== undefined ? { capacity: Number(body.capacity) } : {}),
            ...(body.capacityLabel !== undefined ? { capacityLabel: String(body.capacityLabel) } : {}),
            ...(body.description !== undefined ? { description: String(body.description) } : {}),
            ...(Array.isArray(body.features) ? { featuresJson: JSON.stringify(body.features) } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "banquet-packages":
        updated = await prisma.banquetPackage.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.description !== undefined ? { description: body.description ? String(body.description) : null } : {}),
            ...(body.pricePerPlate !== undefined ? { pricePerPlate: Number(body.pricePerPlate) } : {}),
            ...(body.priceLabel !== undefined ? { priceLabel: String(body.priceLabel) } : {}),
            ...(body.badge !== undefined ? { badge: String(body.badge) } : {}),
            ...(body.isHighlighted !== undefined ? { isHighlighted: Boolean(body.isHighlighted) } : {}),
            ...(body.imageUrl !== undefined ? { imageUrl: String(body.imageUrl) } : {}),
            ...(Array.isArray(body.features) ? { featuresJson: JSON.stringify(body.features) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "banquet-showcase":
        updated = await prisma.siteSetting.upsert({
          where: { key: "banquet_showcase" },
          update: { valueJson: JSON.stringify(body) },
          create: {
            key: "banquet_showcase",
            title: "Banquet Hall Showcase & Advisory",
            valueJson: JSON.stringify(body),
          },
        });
        break;
      case "veg-thali":
        updated = await prisma.siteSetting.upsert({
          where: { key: "veg_thali_section" },
          update: {
            imageUrl: body.imageUrl ? String(body.imageUrl) : undefined,
            valueJson: JSON.stringify(body),
          },
          create: {
            key: "veg_thali_section",
            title: "Grand Andhra Veg Thali Section",
            imageUrl: body.imageUrl ? String(body.imageUrl) : "/images/dishes/andhra-thali.png",
            valueJson: JSON.stringify(body),
          },
        });
        break;
      case "contact": {
        const existing = await prisma.contactInformation.findFirst({ orderBy: { id: "asc" } });
        if (existing) {
          updated = await prisma.contactInformation.update({
            where: { id: existing.id },
            data: {
              brandName: body.brandName ?? existing.brandName,
              addressLine1: body.addressLine1 ?? existing.addressLine1,
              addressLine2: body.addressLine2 ?? existing.addressLine2,
              city: body.city ?? existing.city,
              pincode: body.pincode ?? existing.pincode,
              primaryPhone: body.primaryPhone ?? existing.primaryPhone,
              landline: body.landline ?? existing.landline,
              email: body.email ?? existing.email,
              whatsappNumber: body.whatsappNumber ?? existing.whatsappNumber,
              openingHours: body.openingHours ?? existing.openingHours,
              mapEmbedUrl: body.mapEmbedUrl ?? existing.mapEmbedUrl,
              mapDirectionsUrl: body.mapDirectionsUrl ?? existing.mapDirectionsUrl,
            },
          });
        }
        break;
      }
      case "delivery": {
        const existing = await prisma.deliveryConfig.findFirst({ orderBy: { id: "asc" } });
        if (existing) {
          updated = await prisma.deliveryConfig.update({
            where: { id: existing.id },
            data: {
              supportedCity: body.supportedCity ?? existing.supportedCity,
              supportedPincodesJson: Array.isArray(body.supportedPincodes)
                ? JSON.stringify(body.supportedPincodes)
                : existing.supportedPincodesJson,
              deliveryFee: body.deliveryFee !== undefined ? Number(body.deliveryFee) : existing.deliveryFee,
              freeDeliveryAbove: body.freeDeliveryAbove !== undefined ? Number(body.freeDeliveryAbove) : existing.freeDeliveryAbove,
              taxRatePercent: body.taxRatePercent !== undefined ? Number(body.taxRatePercent) : existing.taxRatePercent,
              deliveryHoursNote: body.deliveryHoursNote ?? existing.deliveryHoursNote,
              upiId: body.upiId ?? existing.upiId,
            },
          });
        }
        break;
      }
      case "navigation":
        updated = await prisma.navigationItem.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.href !== undefined ? { href: String(body.href) } : {}),
            ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.status === "DRAFT" || body.status === "PUBLISHED" ? { status: body.status } : {}),
          },
        });
        break;
      case "footer": {
        const existing = await prisma.footerSetting.findFirst({ orderBy: { id: "asc" } });
        if (existing) {
          updated = await prisma.footerSetting.update({
            where: { id: existing.id },
            data: {
              title: body.title ?? existing.title,
              description: body.description ?? existing.description,
              copyrightText: body.copyrightText ?? existing.copyrightText,
              ctaTitle: body.ctaTitle ?? existing.ctaTitle,
            },
          });
        }
        break;
      }
      case "pages":
        updated = await prisma.websitePage.update({
          where: { id },
          data: {
            ...(body.title !== undefined ? { title: String(body.title) } : {}),
            ...(body.eyebrow !== undefined ? { eyebrow: body.eyebrow ? String(body.eyebrow) : null } : {}),
            ...(body.heading !== undefined ? { heading: body.heading ? String(body.heading) : null } : {}),
            ...(body.seoTitle !== undefined ? { seoTitle: body.seoTitle ? String(body.seoTitle) : null } : {}),
            ...(body.metaDescription !== undefined ? { metaDescription: body.metaDescription ? String(body.metaDescription) : null } : {}),
            ...(body.canonicalUrl !== undefined ? { canonicalUrl: body.canonicalUrl ? String(body.canonicalUrl) : null } : {}),
            ...(body.ogImage !== undefined ? { ogImage: body.ogImage ? String(body.ogImage) : null } : {}),
            ...(body.noIndex !== undefined ? { noIndex: Boolean(body.noIndex) } : {}),
          },
        });
        break;
      case "customers":
        updated = await prisma.customer.update({
          where: { id },
          data: {
            ...(body.name !== undefined ? { name: String(body.name).trim() } : {}),
            ...(body.phone !== undefined ? { phone: String(body.phone).trim() } : {}),
            ...(body.email !== undefined ? { email: body.email ? String(body.email).trim() : null } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
          },
        });
        break;
      case "coupons":
        updated = await prisma.coupon.update({
          where: { id },
          data: {
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
            ...(body.code !== undefined ? { code: String(body.code).trim().toUpperCase() } : {}),
            ...(body.discountText !== undefined ? { discountText: String(body.discountText).trim() } : {}),
            ...(body.minOrder !== undefined ? { minOrder: Number(body.minOrder) } : {}),
          },
        });
        break;
      case "service-areas":
        updated = await prisma.serviceArea.update({
          where: { id },
          data: {
            ...(body.branchName !== undefined ? { branchName: String(body.branchName).trim() } : {}),
            ...(body.areaName !== undefined ? { areaName: String(body.areaName).trim() } : {}),
            ...(body.minOrder !== undefined ? { minOrder: Number(body.minOrder) } : {}),
          },
        });
        break;
      case "users":
        updated = await prisma.adminUser.update({
          where: { id },
          data: {
            ...(body.fullName !== undefined ? { fullName: String(body.fullName) } : {}),
            ...(body.roleId !== undefined ? { roleId: Number(body.roleId) } : {}),
            ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
          },
          select: { id: true, username: true, fullName: true, roleId: true, isActive: true },
        });
        break;
      default:
        return NextResponse.json({ error: "Update not supported for this module." }, { status: 400 });
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "UPDATE",
      module,
      recordId: id || undefined,
      updatedValues: body,
    });

    revalidatePublicSite();
    return NextResponse.json({ item: updated });
  } catch (error) {
    console.error(`PATCH /api/admin/cms/${module} error:`, error);
    return NextResponse.json({ error: "Failed to update record." }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ module: string }> }
) {
  const { module } = await context.params;
  const auth = await requireAdmin(getPermissionForModule(module, true));
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid record ID." }, { status: 400 });
    }

    switch (module) {
      case "hero-slides":
        await prisma.homeHeroSlide.delete({ where: { id } });
        break;
      case "services":
        await prisma.homeService.delete({ where: { id } });
        break;
      case "pillars":
        await prisma.culinaryPillar.delete({ where: { id } });
        break;
      case "hygiene-standards":
        await prisma.hygieneStandard.delete({ where: { id } });
        break;
      case "testimonials":
        await prisma.testimonial.delete({ where: { id } });
        break;
      case "gallery-categories": {
        const count = await prisma.galleryImage.count({ where: { categoryId: id } });
        if (count > 0) {
          return NextResponse.json(
            { error: `Cannot delete category with ${count} image(s). Delete or reassign images first.` },
            { status: 409 }
          );
        }
        await prisma.galleryCategory.delete({ where: { id } });
        break;
      }
      case "gallery-images":
        await prisma.galleryImage.delete({ where: { id } });
        break;
      case "banquet-halls":
        await prisma.banquetHall.delete({ where: { id } });
        break;
      case "banquet-packages":
        await prisma.banquetPackage.delete({ where: { id } });
        break;
      case "navigation":
        await prisma.navigationItem.delete({ where: { id } });
        break;
      case "customers":
        await prisma.customer.delete({ where: { id } });
        break;
      case "coupons":
        await prisma.coupon.delete({ where: { id } });
        break;
      case "service-areas":
        await prisma.serviceArea.delete({ where: { id } });
        break;
      case "media":
        await deleteMediaAssetSafely(id);
        break;
      default:
        return NextResponse.json({ error: "Delete not supported for this module." }, { status: 400 });
    }

    await logAdminActivity({
      admin: auth.admin,
      action: "DELETE",
      module,
      recordId: id,
    });

    revalidatePublicSite();
    return NextResponse.json({ success: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Failed to delete record.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
