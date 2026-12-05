import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {
  PrismaClient,
  PublishStatus,
  SpiceLevel,
  VegType,
  NavLocation,
} from "@prisma/client";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SITE_CONTENT,
} from "../src/lib/seed-data";

const prisma = new PrismaClient();

const TELUGU_NAMES: Record<string, string> = {
  "chicken-dum-biryani": "చికెన్ దమ్ బిర్యానీ",
  "mutton-dum-biryani": "మటన్ దమ్ బిర్యానీ",
  "veg-dum-biryani": "వెజ్ దమ్ బిర్యానీ",
  "andhra-chicken-fry": "ఆంధ్రా కోడి వేపుడు",
  "grand-andhra-veg-thali": "ఆంధ్రా అరిటాకు భోజనం",
};

const GALLERY_SEED: Array<{
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  imageUrl: string;
}> = [
  { slug: "g1", title: "Royal Chicken Dum Biryani", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/chicken-biryani.png" },
  { slug: "g2", title: "Traditional Mutton Dum Biryani", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/mutton-biryani.png" },
  { slug: "g3", title: "Grand Andhra Banana Leaf Thali", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/andhra-thali.png" },
  { slug: "g4", title: "Charcoal Tandoori Platter", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/tandoori.png" },
  { slug: "g5", title: "Indo-Chinese Wok Specialties", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/chinese.png" },
  { slug: "g6", title: "Coastal Andhra Seafood", categorySlug: "food-biryani", categoryName: "Food & Biryani", imageUrl: "/images/dishes/seafood.png" },
  { slug: "g7", title: "Navya Grand Exterior – Vidyanagar Main Road", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-exterior.jpg" },
  { slug: "g8", title: "Royal Fine Dine-in & Banquet Entrance", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-entrance.jpg" },
  { slug: "g9", title: "Main Family Fine Dining Hall", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/restaurant-interior.jpg" },
  { slug: "g10", title: "Family Booth Seating & Jaali Partitions", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/fine-dining.jpg" },
  { slug: "g11", title: "Warm Ambient Evening Dining Booths", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/dining-booths-warm.jpg" },
  { slug: "g12", title: "Private Family Dining Booth", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/private-dining.jpg" },
  { slug: "g13", title: "Navya Grand Table Setting & Menu", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-table-menu.jpg" },
  { slug: "g14", title: "Navya Grand Banquet Hall", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/banquet-hall.jpg" },
  { slug: "g15", title: "Wedding & Reception Stage Arrangements", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/wedding-arrangements.jpg" },
  { slug: "g16", title: "Banquet Hall Wide Seating Layout", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/banquet-seating-wide.jpg" },
  { slug: "g17", title: "Banquet Buffet & Chafing Setup", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/banquet-buffet.jpg" },
  { slug: "g18", title: "Mini Banquet & Conference Hall", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/mini-banquet-hall.jpg" },
  { slug: "g19", title: "Mini Hall Buffet & Seating", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/mini-hall-buffet.jpg" },
  { slug: "g20", title: "Mini Hall Stage Setup", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/mini-hall-stage.jpg" },
  { slug: "g21", title: "Navya Grand Branded Tableware", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/navya-napkins.jpg" },
  { slug: "g22", title: "Official Kitchen Hygiene & Safety Standards", categorySlug: "hygiene-prep", categoryName: "Hygiene & Prep", imageUrl: "/images/hygiene/hygiene-standards.png" },
  { slug: "g23", title: "Fresh Culinary Preparation & Hygiene", categorySlug: "hygiene-prep", categoryName: "Hygiene & Prep", imageUrl: "/images/hygiene/food-preparation.png" },
  { slug: "g24", title: "Sanitized Kitchen Serving Crockery", categorySlug: "hygiene-prep", categoryName: "Hygiene & Prep", imageUrl: "/images/hygiene/kitchen-crockery.jpg" },
  { slug: "g25", title: "Navya Grand Building Front – Bolla's Mansion", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-building-front.jpg" },
  { slug: "g26", title: "Traditional Floral & Banana Leaf Welcome Arch", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-floral-entrance.jpg" },
  { slug: "g27", title: "Bright Family AC Dining Hall", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/dining-bright-hall.jpg" },
  { slug: "g28", title: "Guests Enjoying Family Dining", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/dining-guests-live.jpg" },
  { slug: "g29", title: "Table Setting with Fresh Flowers", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/table-floral-setting.jpg" },
  { slug: "g30", title: "Navya Grand Branded Menu Folders", categorySlug: "restaurant-dining", categoryName: "Restaurant Dining", imageUrl: "/images/spaces/navya-menu-folders.jpg" },
  { slug: "g31", title: "Banquet Hall Round-Table Dining Setup", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/banquet-round-tables.jpg" },
  { slug: "g32", title: "Birthday & Celebration Stage Decor", categorySlug: "banquet-events", categoryName: "Banquet & Events", imageUrl: "/images/spaces/banquet-birthday-stage.jpg" },
];

const HYGIENE_STANDARDS_SEED = [
  {
    slug: "daily-kitchen-sanitization",
    title: "Daily Kitchen Sanitization",
    badge: "Shift-Wise Audit",
    frequency: "3x Daily (Morning, Lunch & Dinner)",
    description:
      "Stainless-steel prep counters, cooking vessels, and cutting stations are thoroughly cleaned and sanitized before and after every service shift.",
    checklist: [
      "Color-coded chopping boards for veg & non-veg",
      "Food-grade stainless steel prep surfaces",
      "Mandatory handwash & glove protocol every 30 mins",
    ],
    iconName: "sparkles",
    imageUrl: "/images/hygiene/kitchen-hygiene.png",
  },
  {
    slug: "chef-staff-grooming",
    title: "Chef & Staff Grooming",
    badge: "Certified Staff",
    frequency: "Daily Pre-Shift Check",
    description:
      "Our culinary and service staff follow strict hand-washing routines and wear clean uniforms, aprons, hair protection, and food-handling gloves.",
    checklist: [
      "Clean chef coats, aprons & hairnets",
      "Food-grade gloves during plating & packing",
      "Daily health & hygiene briefing",
    ],
    iconName: "shield",
    imageUrl: "/images/hygiene/food-preparation.png",
  },
  {
    slug: "temperature-controlled-storage",
    title: "Temperature-Controlled Storage",
    badge: "Cold-Chain Safe",
    frequency: "Checked Every 4 Hours",
    description:
      "Fresh poultry, meats, seafood, dairy, and produce are stored in dedicated, temperature-monitored chillers to preserve natural freshness.",
    checklist: [
      "Dedicated veg, dairy & non-veg cold zones",
      "Daily fresh sourcing with zero stale carryover",
      "Digital temperature logs maintained",
    ],
    iconName: "thermometer",
    imageUrl: "/images/hygiene/kitchen-safety.png",
  },
  {
    slug: "ro-purified-cooking-water",
    title: "RO-Purified Cooking Water",
    badge: "Multi-Stage RO",
    frequency: "Continuous TDS Monitoring",
    description:
      "Multi-stage RO-purified water is used exclusively for cooking, ice preparation, beverage mixing, and washing fresh vegetables and herbs.",
    checklist: [
      "100% RO water for rice, gravies & beverages",
      "Triple-washed fresh vegetables & leafy greens",
      "Regularly serviced commercial filtration unit",
    ],
    iconName: "droplets",
    imageUrl: "/images/hygiene/hygiene-standards.png",
  },
  {
    slug: "food-grade-tamper-evident-packaging",
    title: "Food-Grade Tamper-Evident Packaging",
    badge: "Sealed Dispatch",
    frequency: "Every Delivery & Takeaway Order",
    description:
      "Every online delivery and takeaway order is packed in clean, spill-resistant, food-grade containers sealed at dispatch.",
    checklist: [
      "Leak-proof food-grade containers & cutlery",
      "Tamper-evident safety seal at dispatch counter",
      "Separate hot & cold item bagging",
    ],
    iconName: "package",
    imageUrl: "/images/hygiene/kitchen-crockery.jpg",
  },
  {
    slug: "fresh-spice-grinding-oil-care",
    title: "Fresh Spice Grinding & Oil Care",
    badge: "Pure Ingredients",
    frequency: "Daily Batch Preparation",
    description:
      "We prepare fresh spice blends in controlled batches and monitor cooking oils regularly so every dish tastes clean, wholesome, and authentic.",
    checklist: [
      "In-house roasted & ground spice masalas",
      "Zero reused frying oil policy",
      "FSSAI-compliant ingredient sourcing",
    ],
    iconName: "check",
    imageUrl: "/images/hygiene/food-preparation.png",
  },
];

const HYGIENE_PILLARS_SEED = [
  {
    slug: "german-precision-rational",
    badge: "🇩🇪 German Precision",
    title: "Culinary Excellence",
    brand: "RATIONAL",
    description:
      "Our dishes are crafted using RO purified water and advanced cooking systems from Germany's world-renowned",
    points: [
      "100% RO Water used for all cooking & prep",
      "Preserves maximum essential nutrients",
      "Guarantees supreme hygienic preparation",
    ],
    iconName: "sparkles",
    imageUrl: "/images/hygiene/kitchen-hygiene.png",
  },
  {
    slug: "italian-tech-ifb",
    badge: "🇮🇹 Italian Tech",
    title: "100% RO Sanitized Cutlery",
    brand: "IFB",
    description:
      "Every plate, spoon, and fork is sanitized at high temperatures using RO water and commercial dishwashing systems engineered and imported from Italy by",
    points: [
      "Dedicated RO water connection for dishwashing",
      "Thermal disinfection for 100% germ-free cutlery",
      "Zero water-stain, pristine dining experience",
    ],
    iconName: "droplets",
    imageUrl: "/images/hygiene/kitchen-crockery.jpg",
  },
];

const BANQUET_HALLS_SEED = [
  {
    slug: "grand-banquet-hall",
    title: "Navya Grand Royal Banquet Hall",
    capacity: 300,
    capacityLabel: "300 Guests Capacity",
    description:
      "Spacious fully air-conditioned grand function hall in Vidyanagar, Guntur with deluxe stage lighting, round-table or theatre seating, and dedicated catering.",
    features: [
      "300 Seating / Floating Capacity",
      "Fully Air-Conditioned Luxury Hall",
      "Deluxe Stage & Ambient Lighting",
      "Free Venue for 50+ Guests with Catering",
    ],
    imageUrl: "/images/spaces/banquet-hall.jpg",
  },
  {
    slug: "mini-banquet-conference-hall",
    title: "Mini Banquet & Conference Hall",
    capacity: 100,
    capacityLabel: "100 Guests Capacity",
    description:
      "Intimate air-conditioned function & conference hall ideal for birthday parties, engagements, corporate seminars, workshops, and family get-togethers.",
    features: [
      "100 Guests Capacity",
      "Audio-Visual & Conference Ready",
      "Custom Birthday & Celebration Decor",
      "Dedicated Buffet & Service Team",
    ],
    imageUrl: "/images/spaces/mini-banquet-hall.jpg",
  },
];

const BANQUET_PACKAGES_SEED = [
  {
    slug: "standard-veg",
    title: "Standard Veg. Menu",
    description: "Classic vegetarian banquet feast ideal for family gatherings and celebrations.",
    pricePerPlate: 500,
    priceLabel: "500/- Per Plate",
    badge: "Popular Value",
    isHighlighted: false,
    imageUrl: "/images/banquet/menu-standard-veg.jpg",
    features: [
      "Welcome Drink & Fresh Starters",
      "Traditional Andhra Pulihora / Flavoured Rice",
      "Authentic Veg Biryani & Raitha",
      "Two Premium Veg Curries & Dal",
      "Roti / Naan with Accompaniments",
      "Sambar, Rasam, Curd & Papad",
      "Traditional Sweet & Ice Cream",
    ],
  },
  {
    slug: "premium-veg",
    title: "Premium Veg. Menu",
    description: "Elevated vegetarian banquet spread with paneer specialties and dual desserts.",
    pricePerPlate: 560,
    priceLabel: "560/- Per Plate",
    badge: "Chef's Special",
    isHighlighted: true,
    imageUrl: "/images/banquet/menu-premium-veg.jpg",
    features: [
      "Two Welcome Beverages & Crispy Appetizers",
      "Paneer Tikka / Veg Manchurian",
      "Special Royal Veg Biryani & Pulao",
      "Three Rich Curries (Paneer + Seasonal Veg + Dal)",
      "Assorted Indian Breads Basket",
      "Guntur Special Sambar, Perugu & Vadiyaalu",
      "Two Premium Sweets + Dry Fruit Ice Cream",
      "Beeda / Paan Service",
    ],
  },
  {
    slug: "non-veg",
    title: "Non Veg. Menu",
    description: "Signature Andhra & Mughlai non-veg banquet feast with Dum Biryani & starters.",
    pricePerPlate: 800,
    priceLabel: "800/- Per Plate",
    badge: "Signature Feast",
    isHighlighted: true,
    imageUrl: "/images/banquet/menu-non-veg.jpg",
    features: [
      "Welcome Mocktails & Soups",
      "Chicken Starters + Fish / Mutton Starters",
      "Navya Grand Signature Dum Biryani",
      "Rich Mutton Curry / Chicken Curry",
      "Paneer Veg Curry for Mixed Palates",
      "Assorted Naan, Roti & Parotta",
      "Sambar, Rasam, Curd Rice & Chutneys",
      "Two Luxury Desserts & Ice Cream",
    ],
  },
  {
    slug: "breakfast",
    title: "Breakfast Menu",
    description: "Authentic South Indian morning tiffins & filter coffee for morning ceremonies.",
    pricePerPlate: 175,
    priceLabel: "175/- Per Plate",
    badge: "Morning Events",
    isHighlighted: false,
    imageUrl: "/images/banquet/menu-banner.jpg",
    features: [
      "Steaming Hot Idli with Special Podi & Ghee",
      "Crispy Medu Vada / Mysore Bajji",
      "Masala Dosa / Poori with Potato Masala",
      "Fresh Upma / Pongal Special",
      "Three Varieties of Fresh Chutneys",
      "Guntur Style Authentic Hot Sambar",
      "South Indian Filter Coffee & Tea",
    ],
  },
];

const BANQUET_SLIDES_SEED = [
  { image: "/images/spaces/banquet-hall.jpg", title: "Grand Celebrations & Receptions", subtitle: "A scintillating ambient crafted for your special day" },
  { image: "/images/spaces/wedding-arrangements.jpg", title: "Air-Conditioned Function Halls", subtitle: "300 Capacity & 100 Capacity Halls in Vidyanagar, Guntur" },
  { image: "/images/spaces/banquet-seating-wide.jpg", title: "Deluxe Stage & Ambient Lighting", subtitle: "Ideal for Weddings, Engagements, Anniversaries & Birthdays" },
  { image: "/images/spaces/banquet-round-tables.jpg", title: "Round-Table Banquet Dining", subtitle: "Flexible circular & theatre seating with dedicated hospitality" },
  { image: "/images/spaces/banquet-birthday-stage.jpg", title: "Birthday & Celebration Stage Decor", subtitle: "Custom themed stage setups for birthdays, anniversaries & naming ceremonies" },
  { image: "/images/spaces/mini-banquet-hall.jpg", title: "Mini Banquet & Conference Hall", subtitle: "Workshops, training sessions, birthdays & intimate gatherings" },
  { image: "/images/spaces/banquet-buffet.jpg", title: "Exquisite Multi-Cuisine Catering", subtitle: "Authentic Andhra, North Indian, and Tandoori banquet spreads" },
];

const BANQUET_SHEETS_SEED = [
  { label: "Standard Veg (₹500)", imageUrl: "/images/banquet/menu-standard-veg.jpg" },
  { label: "Premium Veg (₹560)", imageUrl: "/images/banquet/menu-premium-veg.jpg" },
  { label: "Non-Veg (₹800)", imageUrl: "/images/banquet/menu-non-veg.jpg" },
  { label: "Banquets & Conferences", imageUrl: "/images/banquet/menu-banner.jpg" },
  { label: "Printed Menu Sheet 5", imageUrl: "/images/menu/sheet-5.jpg" },
];

const PAGES_SEED = [
  { slug: "home", title: "Home", eyebrow: "Royal Andhra Hospitality", heading: "Navya Grand Multi-Cuisine Restaurant & Banquet", seoTitle: "Navya Grand | Authentic Andhra & Multi-Cuisine Restaurant in Guntur", metaDescription: "Experience royal Andhra biryanis, banana-leaf thalis, fine dining, and grand AC banquet halls in Vidyanagar, Guntur." },
  { slug: "about", title: "About Us", eyebrow: "Our Story & Culinary Philosophy", heading: "About Navya Grand", seoTitle: "About Us | Navya Grand Guntur", metaDescription: "Over 12 years of culinary heritage, authentic Andhra flavours, and warm family hospitality in Vidyanagar, Guntur." },
  { slug: "menu", title: "Menu", eyebrow: "Explore Our Kitchen", heading: "Navya Grand Menu", seoTitle: "Full Menu | Navya Grand Guntur", metaDescription: "Browse our full menu of Andhra Biryanis, Starters, Tandoori, Chinese, South Indian, Seafood, Desserts, and Beverages." },
  { slug: "order-now", title: "Order Online", eyebrow: "Fresh From Our Kitchen", heading: "Order Food Online", seoTitle: "Order Food Online | Navya Grand Guntur", metaDescription: "Order authentic Andhra Biryanis, curries, and meals online for fast Guntur delivery or takeaway." },
  { slug: "banquet-hall", title: "Banquet Hall", eyebrow: "Celebrate Every Special Moment", heading: "Navya Grand Function Halls & Banquets", seoTitle: "Banquet Hall & Function Halls in Guntur | Navya Grand", metaDescription: "Two air-conditioned function halls (300 & 100 capacity) in Vidyanagar, Guntur with bespoke catering packages." },
  { slug: "hygiene-standards", title: "Hygiene Standards", eyebrow: "Quality, Cleanliness & Food Safety", heading: "Our Hygiene Standards", seoTitle: "Hygiene Standards & Food Safety | Navya Grand Guntur", metaDescription: "Explore Navya Grand's certified kitchen hygiene practices, RO-purified water, and RATIONAL/IFB sanitization systems." },
  { slug: "gallery", title: "Gallery", eyebrow: "Visual Tour", heading: "Navya Grand Gallery", seoTitle: "Gallery | Navya Grand Guntur", metaDescription: "Browse photos of Navya Grand's signature dishes, fine dining room, banquet halls, and hygienic kitchen." },
  { slug: "book-a-table", title: "Book a Table", eyebrow: "Family Dining", heading: "Reserve Your Table", seoTitle: "Book a Table | Navya Grand Guntur", metaDescription: "Reserve a family dining table at Navya Grand, Vidyanagar Main Road, Guntur." },
  { slug: "contact", title: "Contact Us", eyebrow: "Get In Touch", heading: "Contact Navya Grand", seoTitle: "Contact Us | Navya Grand Guntur", metaDescription: "Visit or contact Navya Grand at Bolla's Mansion, Vidyanagar Main Road, Guntur." },
  { slug: "order-tracking", title: "Track Order", eyebrow: "Live Kitchen Updates", heading: "Track Your Order", seoTitle: "Track Order | Navya Grand Guntur", metaDescription: "Check real-time preparation and delivery status of your Navya Grand order." },
];

function checkPublicImage(imageUrl: string, missingImages: Set<string>) {
  if (!imageUrl || !imageUrl.startsWith("/")) return;
  const fullPath = path.join(process.cwd(), "public", imageUrl.replace(/^\//, ""));
  if (!fs.existsSync(fullPath)) {
    missingImages.add(imageUrl);
  }
}

async function seedRolesAndAdmin() {
  const permissions = [
    { key: "dashboard.view", name: "View Dashboard", module: "dashboard" },
    { key: "cms.read", name: "View CMS Content", module: "cms" },
    { key: "cms.write", name: "Edit CMS Content", module: "cms" },
    { key: "cms.publish", name: "Publish CMS Content", module: "cms" },
    { key: "menu.read", name: "View Menu", module: "menu" },
    { key: "menu.write", name: "Manage Menu Items & Categories", module: "menu" },
    { key: "menu.delete", name: "Delete Menu Items", module: "menu" },
    { key: "orders.read", name: "View Orders", module: "orders" },
    { key: "orders.write", name: "Update Order Status & Payment", module: "orders" },
    { key: "reservations.read", name: "View Table Reservations", module: "reservations" },
    { key: "reservations.write", name: "Manage Table Reservations", module: "reservations" },
    { key: "banquet.read", name: "View Banquet & Enquiries", module: "banquet" },
    { key: "banquet.write", name: "Manage Banquet Halls, Packages & Enquiries", module: "banquet" },
    { key: "gallery.read", name: "View Gallery", module: "gallery" },
    { key: "gallery.write", name: "Manage Gallery Images & Categories", module: "gallery" },
    { key: "hygiene.read", name: "View Hygiene Standards", module: "hygiene" },
    { key: "hygiene.write", name: "Manage Hygiene Standards", module: "hygiene" },
    { key: "testimonials.read", name: "View Testimonials", module: "testimonials" },
    { key: "testimonials.write", name: "Manage Testimonials", module: "testimonials" },
    { key: "messages.read", name: "View Contact Messages", module: "messages" },
    { key: "messages.write", name: "Manage Contact Messages", module: "messages" },
    { key: "media.upload", name: "Upload Media Assets", module: "media" },
    { key: "media.delete", name: "Delete Media Assets", module: "media" },
    { key: "settings.write", name: "Manage Site & Contact Settings", module: "settings" },
    { key: "users.manage", name: "Manage Admin Users & Roles", module: "users" },
    { key: "logs.view", name: "View Activity Logs", module: "logs" },
  ];

  for (const perm of permissions) {
    await prisma.adminPermission.upsert({
      where: { key: perm.key },
      update: { name: perm.name, module: perm.module },
      create: perm,
    });
  }

  const allPermRows = await prisma.adminPermission.findMany();
  const permIdByKey = new Map(allPermRows.map((p) => [p.key, p.id]));

  const rolesConfig: Array<{
    slug: string;
    name: string;
    description: string;
    permKeys: string[];
  }> = [
    {
      slug: "super_admin",
      name: "Super Admin",
      description: "Full unrestricted access to all modules, settings, users, and audit logs.",
      permKeys: permissions.map((p) => p.key),
    },
    {
      slug: "admin",
      name: "Administrator",
      description: "Full access to restaurant operations, menu, and website CMS.",
      permKeys: permissions.filter((p) => p.key !== "users.manage").map((p) => p.key),
    },
    {
      slug: "content_manager",
      name: "Content Manager",
      description: "Manage website CMS, gallery, hygiene standards, testimonials, and SEO.",
      permKeys: [
        "dashboard.view", "cms.read", "cms.write", "cms.publish",
        "gallery.read", "gallery.write", "hygiene.read", "hygiene.write",
        "testimonials.read", "testimonials.write", "media.upload",
      ],
    },
    {
      slug: "restaurant_manager",
      name: "Restaurant Manager",
      description: "Manage menu, orders, reservations, banquet enquiries, and contact messages.",
      permKeys: [
        "dashboard.view", "menu.read", "menu.write",
        "orders.read", "orders.write", "reservations.read", "reservations.write",
        "banquet.read", "banquet.write", "messages.read", "messages.write",
      ],
    },
    {
      slug: "order_manager",
      name: "Order Manager",
      description: "View and process customer orders and table reservations.",
      permKeys: [
        "dashboard.view", "orders.read", "orders.write",
        "reservations.read", "reservations.write",
      ],
    },
  ];

  for (const r of rolesConfig) {
    const role = await prisma.adminRole.upsert({
      where: { slug: r.slug },
      update: { name: r.name, description: r.description },
      create: { slug: r.slug, name: r.name, description: r.description },
    });

    for (const key of r.permKeys) {
      const pid = permIdByKey.get(key);
      if (!pid) continue;
      await prisma.adminRolePermission.upsert({
        where: { roleId_permissionId: { roleId: role.id, permissionId: pid } },
        update: {},
        create: { roleId: role.id, permissionId: pid },
      });
    }
  }

  const superRole = await prisma.adminRole.findUniqueOrThrow({
    where: { slug: "super_admin" },
  });

  const existingAdminCount = await prisma.adminUser.count();
  if (existingAdminCount === 0) {
    const username = process.env.ADMIN_DEFAULT_USERNAME || "admin";
    const envPass = process.env.ADMIN_DEFAULT_PASSWORD;
    const rawPass =
      envPass && envPass.length >= 8
        ? envPass
        : `NG-${crypto.randomBytes(6).toString("hex")}!`;

    const passwordHash = await bcrypt.hash(rawPass, 12);
    await prisma.adminUser.create({
      data: {
        username,
        fullName: "Navya Grand Super Admin",
        passwordHash,
        roleId: superRole.id,
        isActive: true,
      },
    });

    if (!envPass) {
      console.log(
        `[SEED] Created initial Super Admin "${username}" with generated one-time password: ${rawPass}`
      );
    } else {
      console.log(`[SEED] Created initial Super Admin "${username}" from environment.`);
    }
  }
}

async function main() {
  const missingImages = new Set<string>();
  console.log("Starting idempotent Navya Grand MySQL migration & seed...");

  await seedRolesAndAdmin();

  // 1. Menu Categories (9)
  const categoryIdBySlug = new Map<string, number>();
  for (const cat of INITIAL_CATEGORIES) {
    checkPublicImage(cat.imageUrl, missingImages);
    const saved = await prisma.menuCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
    categoryIdBySlug.set(saved.slug, saved.id);
  }

  // 2. Menu Items (26) + Variants + FeaturedDishes
  let featuredOrder = 1;
  for (const prod of INITIAL_PRODUCTS) {
    checkPublicImage(prod.imageUrl, missingImages);
    const categoryId = categoryIdBySlug.get(prod.categorySlug);
    if (!categoryId) continue;

    const existing = await prisma.menuItem.findUnique({
      where: { slug: prod.slug },
    });

    const item =
      existing ||
      (await prisma.menuItem.create({
        data: {
          slug: prod.slug,
          name: prod.name,
          teluguName: TELUGU_NAMES[prod.slug] || null,
          description: prod.description,
          categoryId,
          price: prod.price,
          vegType: prod.vegType === "veg" ? VegType.VEG : VegType.NON_VEG,
          spiceLevel:
            prod.spiceLevel === "mild"
              ? SpiceLevel.MILD
              : prod.spiceLevel === "medium"
                ? SpiceLevel.MEDIUM
                : prod.spiceLevel === "spicy"
                  ? SpiceLevel.SPICY
                  : null,
          portionSize: prod.variants[0]?.label || "Standard",
          imageUrl: prod.imageUrl,
          isSignature: prod.isSignature,
          isFeatured: prod.isSignature,
          isAvailable: prod.isAvailable,
          isPublished: true,
          sortOrder: prod.sortOrder,
        },
      }));

    if (!existing && prod.variants.length > 0) {
      for (let i = 0; i < prod.variants.length; i++) {
        const v = prod.variants[i];
        await prisma.menuVariant.create({
          data: {
            menuItemId: item.id,
            label: v.label,
            price: v.price,
            sortOrder: i + 1,
            isAvailable: true,
          },
        });
      }
    }

    if (item.isSignature) {
      await prisma.featuredDish.upsert({
        where: { menuItemId: item.id },
        update: {},
        create: {
          menuItemId: item.id,
          title: item.name,
          description: item.description,
          imageUrl: item.imageUrl,
          badge: "Signature Dish",
          sortOrder: featuredOrder++,
          isActive: true,
          status: PublishStatus.PUBLISHED,
        },
      });
    }
  }

  // 3. Home Hero Slides (3)
  for (let i = 0; i < INITIAL_SITE_CONTENT.heroSlides.length; i++) {
    const slide = INITIAL_SITE_CONTENT.heroSlides[i];
    checkPublicImage(slide.desktopImage, missingImages);
    checkPublicImage(slide.mobileImage, missingImages);
    await prisma.homeHeroSlide.upsert({
      where: { slug: slide.id },
      update: {},
      create: {
        slug: slide.id,
        eyebrow: slide.eyebrow,
        title: slide.title,
        subtitle: slide.subtitle,
        description: slide.tagline,
        imageUrl: slide.desktopImage,
        mobileImageUrl: slide.mobileImage,
        ctaPrimaryLabel: slide.ctaPrimaryLabel,
        ctaPrimaryHref: slide.ctaPrimaryHref,
        ctaSecondaryLabel: slide.ctaSecondaryLabel,
        ctaSecondaryHref: slide.ctaSecondaryHref,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 4. Home Services (5)
  for (let i = 0; i < INITIAL_SITE_CONTENT.services.length; i++) {
    const svc = INITIAL_SITE_CONTENT.services[i];
    checkPublicImage(svc.imageUrl, missingImages);
    await prisma.homeService.upsert({
      where: { slug: svc.id },
      update: {},
      create: {
        slug: svc.id,
        title: svc.title,
        description: svc.shortDescription,
        fullDescription: svc.fullDescription,
        highlightsJson: JSON.stringify(svc.highlights),
        imageUrl: svc.imageUrl,
        iconName: svc.iconName,
        actionLabel: svc.actionLabel,
        actionHref: svc.actionHref,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 5. About Content & Culinary Pillars (4)
  checkPublicImage(INITIAL_SITE_CONTENT.about.imageUrl, missingImages);
  await prisma.aboutContent.upsert({
    where: { slug: "main-about" },
    update: {},
    create: {
      slug: "main-about",
      title: INITIAL_SITE_CONTENT.about.heading,
      description: INITIAL_SITE_CONTENT.about.summary,
      extendedStory: INITIAL_SITE_CONTENT.about.extendedStory,
      heritageYears: "12+ Years of Excellence",
      locationLabel: "Bolla's Mansion, Vidyanagar Main Road, Guntur",
      imageUrl: INITIAL_SITE_CONTENT.about.imageUrl,
      sortOrder: 1,
      isActive: true,
      status: PublishStatus.PUBLISHED,
    },
  });

  for (let i = 0; i < INITIAL_SITE_CONTENT.about.pillars.length; i++) {
    const p = INITIAL_SITE_CONTENT.about.pillars[i];
    const slug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    await prisma.culinaryPillar.upsert({
      where: { slug },
      update: {},
      create: {
        slug,
        title: p.title,
        description: p.description,
        icon: p.icon,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 6. Testimonials (4 sample reviews)
  for (let i = 0; i < INITIAL_SITE_CONTENT.testimonials.length; i++) {
    const t = INITIAL_SITE_CONTENT.testimonials[i];
    await prisma.testimonial.upsert({
      where: { slug: t.id },
      update: {},
      create: {
        slug: t.id,
        title: t.name,
        role: t.role,
        description: t.quote,
        rating: t.rating,
        isSample: t.isSample,
        isApproved: true,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 7. Hygiene Standards (6) & Hygiene Pillars (2)
  for (let i = 0; i < HYGIENE_STANDARDS_SEED.length; i++) {
    const h = HYGIENE_STANDARDS_SEED[i];
    checkPublicImage(h.imageUrl, missingImages);
    await prisma.hygieneStandard.upsert({
      where: { slug: h.slug },
      update: {},
      create: {
        slug: h.slug,
        title: h.title,
        description: h.description,
        badge: h.badge,
        frequency: h.frequency,
        checklistJson: JSON.stringify(h.checklist),
        iconName: h.iconName,
        imageUrl: h.imageUrl,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  for (let i = 0; i < HYGIENE_PILLARS_SEED.length; i++) {
    const hp = HYGIENE_PILLARS_SEED[i];
    checkPublicImage(hp.imageUrl, missingImages);
    await prisma.hygienePillar.upsert({
      where: { slug: hp.slug },
      update: {},
      create: {
        slug: hp.slug,
        badge: hp.badge,
        title: hp.title,
        brand: hp.brand,
        description: hp.description,
        pointsJson: JSON.stringify(hp.points),
        iconName: hp.iconName,
        imageUrl: hp.imageUrl,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 8. Gallery Categories (4) & Images (32)
  const galleryCatMap = new Map<string, number>();
  const uniqueGalleryCats = [
    { slug: "food-biryani", title: "Food & Biryani", sortOrder: 1 },
    { slug: "restaurant-dining", title: "Restaurant Dining", sortOrder: 2 },
    { slug: "banquet-events", title: "Banquet & Events", sortOrder: 3 },
    { slug: "hygiene-prep", title: "Hygiene & Prep", sortOrder: 4 },
  ];
  for (const gc of uniqueGalleryCats) {
    const saved = await prisma.galleryCategory.upsert({
      where: { slug: gc.slug },
      update: {},
      create: {
        slug: gc.slug,
        title: gc.title,
        description: `${gc.title} at Navya Grand, Guntur`,
        sortOrder: gc.sortOrder,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
    galleryCatMap.set(gc.slug, saved.id);
  }

  for (let i = 0; i < GALLERY_SEED.length; i++) {
    const g = GALLERY_SEED[i];
    checkPublicImage(g.imageUrl, missingImages);
    const catId = galleryCatMap.get(g.categorySlug);
    if (!catId) continue;
    await prisma.galleryImage.upsert({
      where: { slug: g.slug },
      update: {},
      create: {
        slug: g.slug,
        title: g.title,
        description: `${g.categoryName} — Navya Grand Guntur`,
        imageUrl: g.imageUrl,
        categoryId: catId,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 9. Banquet Halls (2) & Packages (4)
  for (let i = 0; i < BANQUET_HALLS_SEED.length; i++) {
    const bh = BANQUET_HALLS_SEED[i];
    checkPublicImage(bh.imageUrl, missingImages);
    await prisma.banquetHall.upsert({
      where: { slug: bh.slug },
      update: {},
      create: {
        slug: bh.slug,
        title: bh.title,
        capacity: bh.capacity,
        capacityLabel: bh.capacityLabel,
        description: bh.description,
        featuresJson: JSON.stringify(bh.features),
        imageUrl: bh.imageUrl,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  for (let i = 0; i < BANQUET_PACKAGES_SEED.length; i++) {
    const bp = BANQUET_PACKAGES_SEED[i];
    checkPublicImage(bp.imageUrl, missingImages);
    await prisma.banquetPackage.upsert({
      where: { slug: bp.slug },
      update: {},
      create: {
        slug: bp.slug,
        title: bp.title,
        description: bp.description,
        pricePerPlate: bp.pricePerPlate,
        priceLabel: bp.priceLabel,
        badge: bp.badge,
        isHighlighted: bp.isHighlighted,
        imageUrl: bp.imageUrl,
        featuresJson: JSON.stringify(bp.features),
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // 10. Contact Information & Delivery Config & Footer & Navigation & SiteSettings
  const contactCount = await prisma.contactInformation.count();
  if (contactCount === 0) {
    const c = INITIAL_SITE_CONTENT.contact;
    await prisma.contactInformation.create({
      data: {
        title: "Navya Grand Primary Contact",
        brandName: c.brandName,
        addressLine1: c.addressLine1,
        addressLine2: c.addressLine2,
        city: c.city,
        pincode: c.pincode,
        primaryPhone: c.primaryPhone,
        landline: c.landline,
        email: c.email,
        whatsappNumber: c.whatsappNumber,
        openingHours: c.openingHours,
        mapEmbedUrl: c.mapEmbedUrl,
        mapDirectionsUrl: c.mapDirectionsUrl,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  const deliveryCount = await prisma.deliveryConfig.count();
  if (deliveryCount === 0) {
    const d = INITIAL_SITE_CONTENT.deliveryConfig;
    await prisma.deliveryConfig.create({
      data: {
        supportedCity: d.supportedCity,
        supportedPincodesJson: JSON.stringify(d.supportedPincodes),
        deliveryFee: d.deliveryFee,
        freeDeliveryAbove: d.freeDeliveryAbove,
        taxRatePercent: d.taxRatePercent,
        deliveryHoursNote: d.deliveryHoursNote,
        upiId: d.upiId,
      },
    });
  }

  const footerCount = await prisma.footerSetting.count();
  if (footerCount === 0) {
    await prisma.footerSetting.create({
      data: {
        title: "Navya Grand Footer",
        description:
          "Authentic Andhra cuisine, aromatic Dum Biryanis, and royal banquet hospitality in Vidyanagar, Guntur for over 12 years.",
        copyrightText: `© ${new Date().getFullYear()} Navya Grand Restaurant & Banquet, Guntur. All rights reserved.`,
        ctaTitle: "Get In Touch",
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  const navCount = await prisma.navigationItem.count();
  if (navCount === 0) {
    const headerLinks = [
      { title: "Home", href: "/", location: NavLocation.HEADER, sortOrder: 1 },
      { title: "About", href: "/about", location: NavLocation.HEADER, sortOrder: 2 },
      { title: "Menu", href: "/menu", location: NavLocation.HEADER, sortOrder: 3 },
      { title: "Order Now", href: "/order-now", location: NavLocation.HEADER, sortOrder: 4 },
      { title: "Banquet Hall", href: "/banquet-hall", location: NavLocation.HEADER, sortOrder: 5 },
      { title: "Hygiene", href: "/hygiene-standards", location: NavLocation.HEADER, sortOrder: 6 },
      { title: "Gallery", href: "/gallery", location: NavLocation.HEADER, sortOrder: 7 },
      { title: "Contact", href: "/contact", location: NavLocation.HEADER, sortOrder: 8 },
    ];
    for (const item of headerLinks) {
      await prisma.navigationItem.create({
        data: { ...item, isActive: true, status: PublishStatus.PUBLISHED },
      });
    }
  }

  // SiteSettings for Banquet Slides, Banquet Sheets, Guest Advisory, Veg Thali Highlight
  BANQUET_SLIDES_SEED.forEach((s) => checkPublicImage(s.image, missingImages));
  BANQUET_SHEETS_SEED.forEach((s) => checkPublicImage(s.imageUrl, missingImages));

  await prisma.siteSetting.upsert({
    where: { key: "banquet_showcase" },
    update: {},
    create: {
      key: "banquet_showcase",
      title: "Banquet Hall Showcase & Advisory",
      description: "Banquet hero slides, printed menu sheets, and guest advisory.",
      valueJson: JSON.stringify({
        slides: BANQUET_SLIDES_SEED,
        menuSheets: BANQUET_SHEETS_SEED,
        freeVenueOffer:
          "For booking venues we offer FREE venue when you have 50 or more guests.",
        guestAdvisory:
          "Note: We Request the Hon'ble guests to look after and take care of the ornaments wore by their Children. Management will not bear any responsibility in loss of such items.",
      }),
      status: PublishStatus.PUBLISHED,
    },
  });

  await prisma.siteSetting.upsert({
    where: { key: "veg_thali_section" },
    update: {},
    create: {
      key: "veg_thali_section",
      title: "Grand Andhra Veg Thali Section",
      description: "Homepage Andhra Veg Thali highlight block",
      imageUrl: "/images/dishes/andhra-thali.png",
      valueJson: JSON.stringify({
        eyebrow: "Traditional Banana-Leaf Feast",
        heading: "Grand Andhra Veg Thali",
        teluguTitle: "ఆంధ్రా అరిటాకు భోజనం",
        description:
          "A wholesome traditional Andhra meal served fresh with steamed rice, aromatic sambar, pappu, crispy fry, gongura pachadi, curd, sweet, and papad.",
        ctaLabel: "Order Andhra Thali",
      }),
      status: PublishStatus.PUBLISHED,
    },
  });

  // 11. Website Pages & SEO
  for (let i = 0; i < PAGES_SEED.length; i++) {
    const pg = PAGES_SEED[i];
    await prisma.websitePage.upsert({
      where: { slug: pg.slug },
      update: {},
      create: {
        slug: pg.slug,
        title: pg.title,
        eyebrow: pg.eyebrow,
        heading: pg.heading,
        seoTitle: pg.seoTitle,
        metaDescription: pg.metaDescription,
        sortOrder: i + 1,
        isActive: true,
        status: PublishStatus.PUBLISHED,
      },
    });
  }

  // Migration Report
  const [
    pagesCount,
    categoriesCount,
    itemsCount,
    galleryCount,
    packagesCount,
    hygieneCount,
    testimonialsCount,
  ] = await Promise.all([
    prisma.websitePage.count(),
    prisma.menuCategory.count(),
    prisma.menuItem.count(),
    prisma.galleryImage.count(),
    prisma.banquetPackage.count(),
    prisma.hygieneStandard.count(),
    prisma.testimonial.count(),
  ]);

  console.log("\n=== NAVYA GRAND MIGRATION REPORT ===");
  console.log(`Total pages migrated:      ${pagesCount}`);
  console.log(`Total menu categories:     ${categoriesCount}`);
  console.log(`Total menu items:          ${itemsCount}`);
  console.log(`Total gallery images:      ${galleryCount}`);
  console.log(`Total banquet packages:    ${packagesCount}`);
  console.log(`Total hygiene sections:    ${hygieneCount}`);
  console.log(`Total testimonials:        ${testimonialsCount}`);
  console.log(
    `Missing image files:       ${
      missingImages.size === 0 ? "0 (All verified!)" : Array.from(missingImages).join(", ")
    }`
  );
  console.log("====================================\n");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
