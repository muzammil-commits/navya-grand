import { revalidatePath } from "next/cache";
import { PublishStatus, OrderStatus as PrismaOrderStatus, PaymentStatus as PrismaPaymentStatus, ReservationStatus as PrismaReservationStatus, BanquetEnquiryStatus as PrismaBanquetStatus } from "@prisma/client";
import { isDatabaseConfigured, prisma } from "./prisma";
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_SITE_CONTENT } from "./seed-data";
import type {
  BanquetEnquiry,
  Category,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  SiteContent,
  TableReservation,
} from "./types";

export interface GalleryCategoryDTO {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface GalleryImageDTO {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  imageUrl: string;
  categoryId: number;
  categoryTitle: string;
  categorySlug: string;
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface HygieneStandardDTO {
  id: number;
  slug: string;
  title: string;
  description: string;
  badge: string;
  frequency: string;
  checklist: string[];
  iconName: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface HygienePillarDTO {
  id: number;
  slug: string;
  badge: string;
  title: string;
  brand: string;
  description: string;
  points: string[];
  iconName: string;
  imageUrl: string | null;
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface BanquetHallDTO {
  id: number;
  slug: string;
  title: string;
  capacity: number;
  capacityLabel: string;
  description: string;
  features: string[];
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface BanquetPackageDTO {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  pricePerPlate: number;
  priceLabel: string;
  badge: string;
  isHighlighted: boolean;
  imageUrl: string;
  features: string[];
  sortOrder: number;
  isActive: boolean;
  status: "DRAFT" | "PUBLISHED";
}

export interface BanquetShowcaseDTO {
  slides: Array<{ image: string; title: string; subtitle: string }>;
  menuSheets: Array<{ label: string; imageUrl: string }>;
  freeVenueOffer: string;
  guestAdvisory: string;
}

export interface VegThaliSectionDTO {
  eyebrow: string;
  heading: string;
  teluguTitle: string;
  description: string;
  ctaLabel: string;
  imageUrl: string;
}

export function revalidatePublicSite() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/menu");
    revalidatePath("/order-now");
    revalidatePath("/banquet-hall");
    revalidatePath("/hygiene-standards");
    revalidatePath("/gallery");
    revalidatePath("/contact");
    revalidatePath("/book-a-table");
  } catch {
    // Ignore when called outside Next.js request context (e.g., CLI scripts)
  }
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function mapOrderStatusToLabel(status: PrismaOrderStatus): OrderStatus {
  switch (status) {
    case "PENDING":
      return "Order Placed";
    case "CONFIRMED":
      return "Order Accepted";
    case "PREPARING":
      return "Preparing";
    case "READY_FOR_PICKUP":
      return "Ready for Pickup";
    case "OUT_FOR_DELIVERY":
      return "Out for Delivery";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
  }
}

export function mapLabelToPrismaOrderStatus(label: string): PrismaOrderStatus {
  const normalized = label.trim().toUpperCase().replace(/\s+/g, "_");
  switch (normalized) {
    case "ORDER_PLACED":
    case "PENDING":
      return "PENDING";
    case "ORDER_ACCEPTED":
    case "CONFIRMED":
      return "CONFIRMED";
    case "PREPARING":
      return "PREPARING";
    case "READY_FOR_PICKUP":
      return "READY_FOR_PICKUP";
    case "OUT_FOR_DELIVERY":
      return "OUT_FOR_DELIVERY";
    case "DELIVERED":
      return "DELIVERED";
    case "CANCELLED":
      return "CANCELLED";
    default:
      return "PENDING";
  }
}

export function mapPaymentStatusToClient(status: PrismaPaymentStatus): PaymentStatus {
  return status.toLowerCase() as PaymentStatus;
}

export function mapReservationStatusToClient(
  status: PrismaReservationStatus
): TableReservation["status"] {
  switch (status) {
    case "CONFIRMED":
      return "Confirmed";
    case "COMPLETED":
      return "Completed";
    case "CANCELLED":
    case "REJECTED":
      return "Cancelled";
    default:
      return "Pending";
  }
}

export function mapBanquetStatusToClient(
  status: PrismaBanquetStatus
): BanquetEnquiry["status"] {
  switch (status) {
    case "CONTACTED":
      return "Contacted";
    case "DISCUSSION":
    case "QUOTATION_SENT":
      return "Site Visit Scheduled";
    case "CONFIRMED":
      return "Booked";
    case "REJECTED":
    case "COMPLETED":
      return "Closed";
    default:
      return "New";
  }
}

export async function getPublishedCategories(): Promise<Category[]> {
  if (!isDatabaseConfigured()) {
    return INITIAL_CATEGORIES.map((c, idx) => ({ ...c, id: idx + 1 }));
  }
  try {
    const rows = await prisma.menuCategory.findMany({
      where: { isActive: true, status: PublishStatus.PUBLISHED },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });
    if (rows.length === 0) {
      return INITIAL_CATEGORIES.map((c, idx) => ({ ...c, id: idx + 1 }));
    }
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      imageUrl: r.imageUrl,
      sortOrder: r.sortOrder,
    }));
  } catch {
    return INITIAL_CATEGORIES.map((c, idx) => ({ ...c, id: idx + 1 }));
  }
}

export async function getPublishedProducts(includeUnavailable = false): Promise<Product[]> {
  if (!isDatabaseConfigured()) {
    const now = new Date().toISOString();
    return INITIAL_PRODUCTS.map((p, idx) => ({
      ...p,
      id: idx + 1,
      createdAt: now,
      updatedAt: now,
    }));
  }
  try {
    const rows = await prisma.menuItem.findMany({
      where: {
        isPublished: true,
        ...(includeUnavailable ? {} : { isAvailable: true }),
      },
      include: {
        category: true,
        variants: {
          where: { isAvailable: true },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    });

    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      name: r.name,
      description: r.description,
      price: r.discountedPrice ?? r.price,
      categorySlug: r.category.slug,
      vegType: r.vegType === "VEG" ? "veg" : "non-veg",
      imageUrl: r.imageUrl,
      isAvailable: r.isAvailable,
      isSignature: r.isSignature,
      variants: r.variants.map((v) => ({
        label: v.label,
        price: v.discountedPrice ?? v.price,
      })),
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
    }));
  } catch {
    const now = new Date().toISOString();
    return INITIAL_PRODUCTS.map((p, idx) => ({
      ...p,
      id: idx + 1,
      createdAt: now,
      updatedAt: now,
    }));
  }
}

export async function getPublishedSignatureProducts(): Promise<Product[]> {
  const all = await getPublishedProducts(false);
  return all.filter((p) => p.isSignature).slice(0, 6);
}

export async function getPublishedSiteContent(): Promise<SiteContent> {
  if (!isDatabaseConfigured()) {
    return INITIAL_SITE_CONTENT;
  }
  try {
    const [slides, services, about, pillars, testimonials, contact, delivery] =
      await Promise.all([
        prisma.homeHeroSlide.findMany({
          where: { isActive: true, status: PublishStatus.PUBLISHED },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
        prisma.homeService.findMany({
          where: { isActive: true, status: PublishStatus.PUBLISHED },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
        prisma.aboutContent.findFirst({
          where: { isActive: true, status: PublishStatus.PUBLISHED },
          orderBy: { id: "asc" },
        }),
        prisma.culinaryPillar.findMany({
          where: { isActive: true, status: PublishStatus.PUBLISHED },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
        prisma.testimonial.findMany({
          where: { isActive: true, isApproved: true, status: PublishStatus.PUBLISHED },
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
        }),
        prisma.contactInformation.findFirst({
          where: { isActive: true, status: PublishStatus.PUBLISHED },
          orderBy: { id: "asc" },
        }),
        prisma.deliveryConfig.findFirst({ orderBy: { id: "asc" } }),
      ]);

    return {
      heroSlides:
        slides.length > 0
          ? slides.map((s) => ({
              id: s.slug,
              eyebrow: s.eyebrow,
              title: s.title,
              subtitle: s.subtitle,
              tagline: s.description,
              desktopImage: s.imageUrl,
              mobileImage: s.mobileImageUrl,
              ctaPrimaryLabel: s.ctaPrimaryLabel,
              ctaPrimaryHref: s.ctaPrimaryHref,
              ctaSecondaryLabel: s.ctaSecondaryLabel,
              ctaSecondaryHref: s.ctaSecondaryHref,
            }))
          : INITIAL_SITE_CONTENT.heroSlides,
      services:
        services.length > 0
          ? services.map((sv) => ({
              id: sv.slug,
              title: sv.title,
              shortDescription: sv.description,
              fullDescription: sv.fullDescription,
              highlights: safeJsonParse<string[]>(sv.highlightsJson, []),
              imageUrl: sv.imageUrl,
              iconName: (sv.iconName as SiteContent["services"][number]["iconName"]) || "utensils",
              actionLabel: sv.actionLabel,
              actionHref: sv.actionHref,
            }))
          : INITIAL_SITE_CONTENT.services,
      about: about
        ? {
            heading: about.title,
            summary: about.description,
            extendedStory: about.extendedStory,
            pillars:
              pillars.length > 0
                ? pillars.map((p) => ({
                    title: p.title,
                    description: p.description,
                    icon: p.icon,
                  }))
                : INITIAL_SITE_CONTENT.about.pillars,
            imageUrl: about.imageUrl,
          }
        : INITIAL_SITE_CONTENT.about,
      testimonials:
        testimonials.length > 0
          ? testimonials.map((t) => ({
              id: t.slug,
              name: t.title,
              role: t.role,
              quote: t.description,
              rating: t.rating,
              isSample: t.isSample,
            }))
          : INITIAL_SITE_CONTENT.testimonials,
      contact: contact
        ? {
            brandName: contact.brandName,
            addressLine1: contact.addressLine1,
            addressLine2: contact.addressLine2,
            city: contact.city,
            pincode: contact.pincode,
            primaryPhone: contact.primaryPhone,
            landline: contact.landline,
            email: contact.email,
            whatsappNumber: contact.whatsappNumber,
            openingHours: contact.openingHours,
            mapEmbedUrl: contact.mapEmbedUrl,
            mapDirectionsUrl: contact.mapDirectionsUrl,
          }
        : INITIAL_SITE_CONTENT.contact,
      deliveryConfig: delivery
        ? {
            supportedCity: delivery.supportedCity,
            supportedPincodes: safeJsonParse<string[]>(
              delivery.supportedPincodesJson,
              INITIAL_SITE_CONTENT.deliveryConfig.supportedPincodes
            ),
            deliveryFee: delivery.deliveryFee,
            freeDeliveryAbove: delivery.freeDeliveryAbove,
            taxRatePercent: delivery.taxRatePercent,
            deliveryHoursNote: delivery.deliveryHoursNote,
            upiId: process.env.RESTAURANT_UPI_ID || delivery.upiId,
            gatewayConfigured: Boolean(
              process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
            ),
          }
        : INITIAL_SITE_CONTENT.deliveryConfig,
    };
  } catch {
    return INITIAL_SITE_CONTENT;
  }
}

export async function getPublishedGallery(): Promise<{
  categories: GalleryCategoryDTO[];
  images: GalleryImageDTO[];
}> {
  if (!isDatabaseConfigured()) {
    return { categories: [], images: [] };
  }
  try {
    const [categories, images] = await Promise.all([
      prisma.galleryCategory.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.galleryImage.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        include: { category: true },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);

    return {
      categories: categories.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        description: c.description,
        sortOrder: c.sortOrder,
        isActive: c.isActive,
        status: c.status,
      })),
      images: images
        .filter((img) => img.category.isActive && img.category.status === PublishStatus.PUBLISHED)
        .map((img) => ({
          id: img.id,
          slug: img.slug,
          title: img.title,
          description: img.description,
          imageUrl: img.imageUrl,
          categoryId: img.categoryId,
          categoryTitle: img.category.title,
          categorySlug: img.category.slug,
          sortOrder: img.sortOrder,
          isActive: img.isActive,
          status: img.status,
        })),
    };
  } catch {
    return { categories: [], images: [] };
  }
}

export async function getPublishedHygiene(): Promise<{
  standards: HygieneStandardDTO[];
  pillars: HygienePillarDTO[];
}> {
  if (!isDatabaseConfigured()) {
    return { standards: [], pillars: [] };
  }
  try {
    const [standards, pillars] = await Promise.all([
      prisma.hygieneStandard.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.hygienePillar.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
    ]);

    return {
      standards: standards.map((s) => ({
        id: s.id,
        slug: s.slug,
        title: s.title,
        description: s.description,
        badge: s.badge,
        frequency: s.frequency,
        checklist: safeJsonParse<string[]>(s.checklistJson, []),
        iconName: s.iconName,
        imageUrl: s.imageUrl,
        sortOrder: s.sortOrder,
        isActive: s.isActive,
        status: s.status,
      })),
      pillars: pillars.map((p) => ({
        id: p.id,
        slug: p.slug,
        badge: p.badge,
        title: p.title,
        brand: p.brand,
        description: p.description,
        points: safeJsonParse<string[]>(p.pointsJson, []),
        iconName: p.iconName,
        imageUrl: p.imageUrl,
        sortOrder: p.sortOrder,
        isActive: p.isActive,
        status: p.status,
      })),
    };
  } catch {
    return { standards: [], pillars: [] };
  }
}

export async function getPublishedBanquetData(): Promise<{
  halls: BanquetHallDTO[];
  packages: BanquetPackageDTO[];
  showcase: BanquetShowcaseDTO;
}> {
  const defaultShowcase: BanquetShowcaseDTO = {
    slides: [],
    menuSheets: [],
    freeVenueOffer:
      "For booking venues we offer FREE venue when you have 50 or more guests.",
    guestAdvisory:
      "Note: We Request the Hon'ble guests to look after and take care of the ornaments wore by their Children. Management will not bear any responsibility in loss of such items.",
  };

  if (!isDatabaseConfigured()) {
    return { halls: [], packages: [], showcase: defaultShowcase };
  }
  try {
    const [halls, packages, showcaseSetting] = await Promise.all([
      prisma.banquetHall.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.banquetPackage.findMany({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.siteSetting.findUnique({ where: { key: "banquet_showcase" } }),
    ]);

    return {
      halls: halls.map((h) => ({
        id: h.id,
        slug: h.slug,
        title: h.title,
        capacity: h.capacity,
        capacityLabel: h.capacityLabel,
        description: h.description,
        features: safeJsonParse<string[]>(h.featuresJson, []),
        imageUrl: h.imageUrl,
        sortOrder: h.sortOrder,
        isActive: h.isActive,
        status: h.status,
      })),
      packages: packages.map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        pricePerPlate: p.pricePerPlate,
        priceLabel: p.priceLabel,
        badge: p.badge,
        isHighlighted: p.isHighlighted,
        imageUrl: p.imageUrl,
        features: safeJsonParse<string[]>(p.featuresJson, []),
        sortOrder: p.sortOrder,
        isActive: p.isActive,
        status: p.status,
      })),
      showcase: showcaseSetting
        ? safeJsonParse<BanquetShowcaseDTO>(showcaseSetting.valueJson, defaultShowcase)
        : defaultShowcase,
    };
  } catch {
    return { halls: [], packages: [], showcase: defaultShowcase };
  }
}

export async function getPublishedNavigationAndFooter() {
  if (!isDatabaseConfigured()) {
    return { headerLinks: [], footer: null };
  }
  try {
    const [headerLinks, footer] = await Promise.all([
      prisma.navigationItem.findMany({
        where: { location: "HEADER", isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      }),
      prisma.footerSetting.findFirst({
        where: { isActive: true, status: PublishStatus.PUBLISHED },
        orderBy: { id: "asc" },
      }),
    ]);
    return { headerLinks, footer };
  } catch {
    return { headerLinks: [], footer: null };
  }
}

export async function getOrderByRefFromDb(orderRef: string): Promise<Order | null> {
  if (!isDatabaseConfigured()) return null;
  const normalized = orderRef.trim().toUpperCase();
  const row = await prisma.order.findUnique({
    where: { orderRef: normalized },
    include: { items: true },
  });
  if (!row) return null;
  return {
    id: row.id,
    orderRef: row.orderRef,
    customerName: row.customerName,
    phone: row.phone,
    email: row.email || "",
    orderType: row.orderType === "TAKEAWAY" ? "takeaway" : "delivery",
    address: row.address,
    landmark: row.landmark || "",
    city: row.city,
    pincode: row.pincode,
    instructions: row.instructions || "",
    items: row.items.map((i) => ({
      productId: i.menuItemId || 0,
      name: i.name,
      variantLabel: i.variantLabel,
      unitPrice: i.unitPrice,
      quantity: i.quantity,
      lineTotal: i.lineTotal,
      instructions: i.instructions || undefined,
    })),
    subtotal: row.subtotal,
    deliveryCharge: row.deliveryCharge,
    taxAmount: row.taxAmount,
    discountAmount: row.discountAmount,
    totalAmount: row.totalAmount,
    paymentMethod: row.paymentMethod.toLowerCase() as PaymentMethod,
    paymentStatus: mapPaymentStatusToClient(row.paymentStatus),
    paymentRef: row.paymentRef || "",
    orderStatus: mapOrderStatusToLabel(row.orderStatus),
    estimatedTime: row.estimatedTime,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
