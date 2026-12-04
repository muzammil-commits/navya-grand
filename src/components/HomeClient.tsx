"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Utensils,
  Flame,
  Crown,
  Bike,
  Users,
  Gem,
  ShieldCheck,
  Smile,
  Heart,
  Star,
  CalendarCheck,
  Plus,
  CheckCircle2,
  Sparkles,
  Droplets,
  ThermometerSnowflake,
  PackageCheck,
  Leaf,
} from "lucide-react";
import { useUI } from "@/context/UIContext";
import { useCart } from "@/context/CartContext";
import { VegBadge } from "./VegBadge";
import type { Category, Product, ServiceItem, SiteContent } from "@/lib/types";

interface HomeClientProps {
  siteContent: SiteContent;
  signatureProducts: Product[];
  categories: Category[];
  vegThaliProduct?: Product | null;
}

function ServiceIcon({ name }: { name: ServiceItem["iconName"] }) {
  switch (name) {
    case "utensils":
      return <Utensils className="w-6 h-6" />;
    case "flame":
      return <Flame className="w-6 h-6" />;
    case "crown":
      return <Crown className="w-6 h-6" />;
    case "bike":
      return <Bike className="w-6 h-6" />;
    case "users":
      return <Users className="w-6 h-6" />;
  }
}

function PillarIcon({ icon }: { icon: string }) {
  switch (icon) {
    case "gem":
      return <Gem className="w-5 h-5" />;
    case "shield":
      return <ShieldCheck className="w-5 h-5" />;
    case "smile":
      return <Smile className="w-5 h-5" />;
    default:
      return <Heart className="w-5 h-5" />;
  }
}

const SPECIALS_MAP = [
  {
    name: "Biryani",
    slug: "biryani",
    image: "/images/dishes/chicken-biryani.png",
  },
  {
    name: "Andhra Thali",
    slug: "andhra-specials",
    image: "/images/dishes/andhra-thali.png",
  },
  {
    name: "Tandoori",
    slug: "tandoori",
    image: "/images/dishes/tandoori.png",
  },
  {
    name: "Chinese",
    slug: "chinese",
    image: "/images/dishes/chinese.png",
  },
  {
    name: "South Indian",
    slug: "south-indian",
    image: "/images/dishes/south-indian.png",
  },
  {
    name: "Sea Food",
    slug: "seafood",
    image: "/images/dishes/seafood.png",
  },
];

const TELUGU_DISH_NAMES: Record<string, string> = {
  "chicken-dum-biryani": "చికెన్ దమ్ బిర్యానీ",
  "chicken-biryani": "చికెన్ దమ్ బిర్యానీ",
  "mutton-dum-biryani": "మటన్ దమ్ బిర్యానీ",
  "mutton-biryani": "మటన్ దమ్ బిర్యానీ",
  "veg-dum-biryani": "వెజ్ దమ్ బిర్యానీ",
  "veg-biryani": "వెజ్ దమ్ బిర్యానీ",
  "andhra-chicken-fry": "ఆంధ్రా కోడి వేపుడు",
  "andhra-kodi-vepudu": "ఆంధ్రా కోడి వేపుడు",
  "grand-andhra-veg-thali": "ఆంధ్రా అరిటాకు భోజనం",
};

const HYGIENE_PROTOCOLS = [
  {
    id: "sanitization",
    icon: Sparkles,
    title: "Daily Kitchen Sanitization",
    badge: "Shift-Wise Audit",
    frequency: "3x Daily (Morning, Lunch & Dinner)",
    summary:
      "Stainless-steel prep counters, cooking vessels, tandoor stations, and cutting boards are sanitized with food-safe solutions before and after every service shift.",
    checklist: [
      "Color-coded chopping boards for veg & non-veg",
      "Food-grade stainless steel prep surfaces",
      "Mandatory handwash & glove protocol every 30 mins",
    ],
  },
  {
    id: "water",
    icon: Droplets,
    title: "RO-Purified Cooking Water",
    badge: "Multi-Stage RO",
    frequency: "Continuous TDS Monitoring",
    summary:
      "Multi-stage RO-purified water is used exclusively across all curries, biryanis, ice preparation, beverages, and fresh vegetable washing.",
    checklist: [
      "100% RO water for rice, gravies & beverages",
      "Triple-washed fresh vegetables & leafy greens",
      "Regularly serviced commercial filtration unit",
    ],
  },
  {
    id: "storage",
    icon: ThermometerSnowflake,
    title: "Temperature-Controlled Storage",
    badge: "Cold-Chain Safe",
    frequency: "Checked Every 4 Hours",
    summary:
      "Fresh poultry, meats, seafood, dairy, and produce are stored in separate, temperature-monitored chillers to lock in natural freshness.",
    checklist: [
      "Dedicated veg, dairy & non-veg cold zones",
      "Daily fresh sourcing with zero stale carryover",
      "Hand-ground spices & monitored cooking oils",
    ],
  },
  {
    id: "packaging",
    icon: PackageCheck,
    title: "Tamper-Evident Packaging",
    badge: "Sealed Dispatch",
    frequency: "Every Delivery & Takeaway Order",
    summary:
      "Every online delivery and takeaway order is packed hot in clean, spill-resistant, BPA-free food-grade containers sealed before dispatch.",
    checklist: [
      "Leak-proof food-grade containers & cutlery",
      "Tamper-evident safety seal at dispatch counter",
      "Separate hot & cold item bagging",
    ],
  },
] as const;

export function HomeClient({
  siteContent,
  signatureProducts,
  vegThaliProduct,
}: HomeClientProps) {
  const {
    openBookingModal,
    openBanquetModal,
    openServiceModal,
    openProductModal,
    showToast,
  } = useUI();
  const { addItem } = useCart();

  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [activeHygieneIdx, setActiveHygieneIdx] = useState(0);
  const activeProtocol = HYGIENE_PROTOCOLS[activeHygieneIdx];
  const ActiveProtocolIcon = activeProtocol.icon;

  // Sticky Scroll-Driven Signature Dishes Showcase state
  const sigDishes = signatureProducts.slice(0, 4);
  const sigSectionRef = useRef<HTMLElement | null>(null);
  const [sigProgress, setSigProgress] = useState(0);
  const [activeSigIdx, setActiveSigIdx] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const updateScrollProgress = () => {
      const el = sigSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      setSigProgress(raw);
      if (sigDishes.length > 0) {
        const idx = Math.min(
          sigDishes.length - 1,
          Math.floor(raw * sigDishes.length * 0.999)
        );
        setActiveSigIdx(idx);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScrollProgress);
    };
    updateScrollProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [sigDishes.length]);

  const activeSigDish = sigDishes[activeSigIdx] || sigDishes[0];

  const slides = siteContent.heroSlides;
  const testimonials = siteContent.testimonials;

  // Auto-advance hero slides every 5 seconds (pauses on hover)
  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const nextHeroSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const prevHeroSlide = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const currentSlide = slides[activeSlide] || slides[0];

  const handleQuickAddSignature = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const defaultVariant =
      product.variants.length > 0 ? product.variants[0].label : null;
    const defaultPrice =
      product.variants.length > 0 ? product.variants[0].price : product.price;

    addItem(product, {
      quantity: 1,
      variantLabel: defaultVariant,
      unitPrice: defaultPrice,
    });
    showToast({
      title: `${product.name} added to cart`,
      description: `₹${defaultPrice}`,
      type: "success",
    });
  };

  return (
    <div className="w-full overflow-x-clip">
      {/* 1. HERO SLIDER */}
      <section
        className="relative w-full overflow-hidden bg-[#3D050C] min-h-[500px] sm:min-h-[540px] md:min-h-[520px] lg:min-h-[580px] flex items-center"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="Featured Highlights"
      >
        {/* Background Slides */}
        {slides.map((slide, idx) => {
          const isActive = idx === activeSlide;
          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
              }`}
            >
              {/* Desktop Hero Image */}
              <img
                src={slide.desktopImage}
                alt={slide.title}
                className="hidden md:block w-full h-full object-cover object-right animate-hero-desktop"
              />
              {/* Mobile-Only Hero Image */}
              <img
                src={slide.mobileImage}
                alt={slide.title}
                className="block md:hidden w-full h-full object-cover object-center animate-hero-mobile"
              />
              {/* Orange-Red Gradient Overlay for high-contrast typography */}
              <div
                className="absolute inset-0 md:bg-gradient-to-r md:from-black/90 md:via-[#4B0710]/60 md:to-transparent bg-gradient-to-b from-black/85 via-[#4B0710]/50 to-black/80"
              />
              {/* Subtle warm glow */}
              <div className="absolute inset-0 bg-radial from-[#D4A143]/15 via-transparent to-transparent animate-glow-pulse pointer-events-none" />
            </div>
          );
        })}

        {/* Hero Foreground Copy */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 pb-20 sm:pb-24">
          <div className="max-w-xl text-center md:text-left mx-auto md:mx-0">
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm uppercase tracking-[0.22em] text-[#FDF7EC] font-bold mb-2">
              <span className="hidden sm:inline-block w-8 h-[2px] bg-[#5E0B15]" />
              <span>{currentSlide.eyebrow}</span>
              <span className="hidden sm:inline-block w-8 h-[2px] bg-[#5E0B15]" />
            </div>

            <h1 className="heading-hero font-display font-bold text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.7)]">
              {currentSlide.title}
            </h1>

            <p className="mt-2 sm:mt-3 font-display italic text-base sm:text-xl lg:text-2xl text-[#FDF7EC] drop-shadow-sm">
              {currentSlide.subtitle}
            </p>

            <div className="mt-3 sm:mt-4 inline-block px-4 py-1.5 rounded-full bg-[#5E0B15]/85 border border-white/30 text-[11px] sm:text-sm text-white font-semibold tracking-wide shadow-md">
              {currentSlide.tagline}
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                href={currentSlide.ctaPrimaryHref}
                prefetch={true}
                className="btn-maroon inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full text-sm sm:text-base font-bold shadow-lg transition-transform active:scale-95"
              >
                <span>{currentSlide.ctaPrimaryLabel}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>

              {currentSlide.ctaSecondaryHref === "/book-a-table" ? (
                <button
                  type="button"
                  onClick={openBookingModal}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#5E0B15] border border-white/60 text-sm sm:text-base font-bold backdrop-blur-xs transition-all cursor-pointer shadow-md"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{currentSlide.ctaSecondaryLabel}</span>
                </button>
              ) : (
                <Link
                  href={currentSlide.ctaSecondaryHref}
                  prefetch={true}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#5E0B15] border border-white/60 text-sm sm:text-base font-bold backdrop-blur-xs transition-all cursor-pointer shadow-md"
                >
                  <span>{currentSlide.ctaSecondaryLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Hero Slider Controls */}
        <div className="absolute z-20 bottom-5 left-0 right-0 flex items-center justify-between max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all rounded-full cursor-pointer ${
                  idx === activeSlide
                    ? "w-8 h-2.5 bg-[#5E0B15] shadow-md"
                    : "w-2.5 h-2.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevHeroSlide}
              aria-label="Previous Slide"
              className="w-9 h-9 rounded-full bg-black/40 hover:bg-[#5E0B15] text-white flex items-center justify-center border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextHeroSlide}
              aria-label="Next Slide"
              className="w-9 h-9 rounded-full bg-black/40 hover:bg-[#5E0B15] text-white flex items-center justify-center border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 2. OUR SERVICES */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 mb-7 sm:mb-9">
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#5E0B15]" />
            <h2 className="heading-section font-display font-bold text-[#3D050C] text-center">
              Our Services
            </h2>
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#5E0B15]" />
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {siteContent.services.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-2xl border border-[#5E0B15]/20 p-4 sm:p-5 text-center shadow-xs hover:shadow-lg hover:border-[#5E0B15] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#5E0B15] text-white flex items-center justify-center shadow-md group-hover:scale-105 group-hover:bg-[#4B0710] transition-all">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <h3 className="mt-3.5 font-display text-base sm:text-lg font-bold text-[#3D050C] group-hover:text-[#5E0B15] transition-colors leading-snug">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#664941] leading-relaxed line-clamp-3">
                    {service.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openServiceModal(service)}
                  className="mt-4 inline-flex items-center justify-center gap-1 text-xs font-bold text-[#5E0B15] hover:text-[#4B0710] cursor-pointer"
                >
                  <span>Discover More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT NAVYA GRAND */}
      <section className="py-8 sm:py-14">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-[#5E0B15]/20 shadow-md p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#5E0B15]/30 shadow-lg aspect-[16/10]">
                <img
                  src={siteContent.about.imageUrl}
                  alt="Navya Grand Fine Dining Restaurant Interior"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="heading-section font-display font-bold text-[#3D050C]">
                About{" "}
                <span className="text-[#5E0B15]">Navya Grand</span>
              </h2>
              <p className="text-sm sm:text-base text-[#664941] leading-relaxed">
                {siteContent.about.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {siteContent.about.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="flex flex-col items-center text-center p-2.5 rounded-xl bg-[#FDF7EC] border border-[#5E0B15]/20"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#5E0B15]/10 text-[#5E0B15] flex items-center justify-center mb-1.5">
                      <PillarIcon icon={pillar.icon} />
                    </span>
                    <span className="text-xs font-bold text-[#3D050C] leading-tight">
                      {pillar.title}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  prefetch={true}
                  className="btn-maroon inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold shadow-md"
                >
                  <span>Know More</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </Link>
                <Link
                  href="/hygiene-standards"
                  prefetch={true}
                  className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm"
                >
                  <span>Hygiene Standards</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE FLAVOURS – EXACT EDITORIAL SPLIT-CURVE STICKY SHOWCASE */}
      <section
        ref={sigSectionRef}
        aria-label="Signature dishes"
        className="relative my-6 sm:my-10 border-y border-[#D4A43A]/30 bg-[#4A2C1D] text-[#FFF9F0]"
        style={{ height: `${Math.max(2, sigDishes.length) * 80}svh` }}
      >
        <div className="sticky top-0 min-h-[100svh] w-full overflow-clip flex items-center py-8 sm:py-12">
          {/* Curved Crimson-Maroon Right Panel + Mandala Line Art */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
          >
            {/* Desktop Curved Maroon Right Wing */}
            <svg
              viewBox="0 0 1440 800"
              preserveAspectRatio="none"
              className="hidden lg:block absolute inset-0 w-full h-full"
            >
              <path
                d="M1040,0 C930,220 940,580 1075,800 L1440,800 L1440,0 Z"
                fill="#7D1D1D"
              />
            </svg>
            {/* Mobile Curved Maroon Bottom Wing */}
            <svg
              viewBox="0 0 400 800"
              preserveAspectRatio="none"
              className="lg:hidden absolute inset-0 w-full h-full"
            >
              <path
                d="M0,560 C120,515 280,515 400,560 L400,800 L0,800 Z"
                fill="#7D1D1D"
              />
            </svg>
            {/* Subtle Geometric Mandala Rings on Right */}
            <svg
              viewBox="0 0 500 500"
              className="absolute right-[-80px] top-1/2 -translate-y-1/2 w-[380px] h-[380px] sm:w-[520px] sm:h-[520px] opacity-20 text-[#ECC572]"
              fill="none"
            >
              {[0, 30, 60, 90, 120, 150].map((deg) => (
                <ellipse
                  key={deg}
                  cx="250"
                  cy="250"
                  rx="220"
                  ry="95"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  transform={`rotate(${deg} 250 250)`}
                />
              ))}
              <circle cx="250" cy="250" r="230" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              {/* Left Editorial Dish Details */}
              <div className="lg:col-span-6 space-y-3 sm:space-y-4 text-left">
                <div className="flex items-center gap-3 text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#D4A43A] font-semibold">
                  <span>Signature Flavours</span>
                  <span className="w-8 h-px bg-[#D4A43A]/60" />
                  <span className="tracking-normal normal-case font-medium text-[#ECC572]">
                    మా ప్రత్యేకతలు
                  </span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FFF9F0] leading-tight">
                  A Taste of{" "}
                  <span className="italic text-[#D4A43A] font-semibold">
                    Tradition
                  </span>
                </h2>

                {activeSigDish && (
                  <>
                    {/* Veg / Non-Veg + Category Pill */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold uppercase tracking-wider text-[#FFF9F0]/90">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          activeSigDish.vegType === "veg"
                            ? "bg-emerald-400"
                            : "bg-red-500"
                        }`}
                      />
                      <span>
                        {activeSigDish.vegType === "veg"
                          ? "PURE VEG • SIGNATURE SPECIALS"
                          : "NON-VEG • SIGNATURE SPECIALS"}
                      </span>
                    </div>

                    {/* Large Serif Dish Name */}
                    <div>
                      <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FFF9F0] leading-[1.06]">
                        {activeSigDish.name}
                      </h3>
                      <p className="text-sm sm:text-base text-[#D4A43A] font-medium mt-1">
                        {TELUGU_DISH_NAMES[activeSigDish.slug] ||
                          "నవ్య గ్రాండ్ ప్రత్యేక వంటకం"}
                      </p>
                    </div>

                    {/* Dish Description */}
                    <p className="text-xs sm:text-base text-[#FFF9F0]/80 leading-relaxed max-w-md line-clamp-2 sm:line-clamp-3">
                      {activeSigDish.description}
                    </p>

                    {/* Price + ADD TO PLATE Button */}
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <span className="font-display text-3xl sm:text-4xl font-bold text-[#FFF9F0]">
                        ₹{activeSigDish.price}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleQuickAddSignature(e, activeSigDish)}
                        className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-[#D4A43A] hover:bg-[#ECC572] text-[#3A2113] text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-lg transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4 stroke-[2.5]" />
                        <span>Add to Plate</span>
                      </button>
                    </div>
                  </>
                )}

                {/* 4 Circular Thumbnails Selector */}
                <div className="pt-2 sm:pt-4 flex items-center gap-3 sm:gap-4">
                  {sigDishes.map((dish, idx) => {
                    const isActive = idx === activeSigIdx;
                    return (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => setActiveSigIdx(idx)}
                        aria-label={`Select ${dish.name}`}
                        className="group flex flex-col items-center cursor-pointer focus:outline-none"
                      >
                        <div
                          className={`w-11 h-11 sm:w-13 sm:h-13 rounded-full overflow-hidden border-2 transition-all duration-300 ${
                            isActive
                              ? "border-[#D4A43A] scale-110 shadow-md"
                              : "border-white/25 opacity-70 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={dish.imageUrl}
                            alt={dish.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <span
                          className={`h-0.5 rounded-full mt-1.5 transition-all duration-300 ${
                            isActive ? "w-8 bg-[#D4A43A]" : "w-0 bg-transparent"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Rotating Dish Platter on the Curved Seam */}
              <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
                <div
                  onClick={() => activeSigDish && openProductModal(activeSigDish)}
                  className="relative w-52 h-52 sm:w-76 sm:h-76 lg:w-[400px] lg:h-[400px] rounded-full cursor-pointer shadow-[0_24px_60px_rgba(0,0,0,0.55)] border-4 border-[#FFF9F0]/20 bg-[#3A2113] overflow-hidden"
                >
                  {sigDishes.map((dish, idx) => (
                    <img
                      key={dish.id}
                      src={dish.imageUrl}
                      alt={dish.name}
                      style={{
                        transform: `rotate(${(sigProgress * 45 - idx * 8).toFixed(1)}deg) scale(${
                          idx === activeSigIdx ? 1.03 : 0.94
                        })`,
                      }}
                      className={`absolute inset-0 w-full h-full object-cover rounded-full transition-all duration-500 ease-out ${
                        idx === activeSigIdx
                          ? "opacity-100 z-10"
                          : "opacity-0 z-0 pointer-events-none"
                      }`}
                    />
                  ))}
                </div>

                {/* Bottom-Right View Full Menu Link */}
                <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-10 lg:right-0">
                  <Link
                    href="/menu"
                    prefetch={true}
                    className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-[#FFF9F0]/90 hover:text-[#ECC572] transition-colors"
                  >
                    <span>View Full Menu</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR SPECIALS – CATEGORY CARDS */}
      <section className="py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 mb-7 sm:mb-9">
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#5E0B15]" />
            <h2 className="heading-section font-display font-bold text-[#3D050C] text-center">
              Our Specials
            </h2>
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#5E0B15]" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {SPECIALS_MAP.map((cat) => (
              <Link
                key={cat.name}
                href={`/menu?category=${cat.slug}`}
                prefetch={true}
                className="group rounded-2xl overflow-hidden bg-white border border-[#5E0B15]/20 shadow-xs hover:shadow-lg hover:border-[#5E0B15] transition-all flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#F6EAD4]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="bg-[#5E0B15] group-hover:bg-[#4B0710] transition-colors py-2.5 px-2 text-center">
                  <span className="font-display font-bold text-xs sm:text-sm text-white">
                    {cat.name}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5B. VEG THALI & ARITAKU BHOJANAM SPOTLIGHT */}
      <section className="py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-[#5E0B15]/25 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 space-y-4 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <VegBadge vegType="veg" showLabel />
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF7EC] border border-[#5E0B15]/25 text-[#5E0B15] text-xs font-bold">
                  <Leaf className="w-3.5 h-3.5" />
                  <span>Aritaku Bhojanam • Banana Leaf Meals</span>
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="heading-section font-display font-bold text-[#3D050C]">
                  Grand Andhra Veg Thali &amp;{" "}
                  <span className="text-[#5E0B15]">Aritaku Bhojanam</span>
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#664941]">
                  Traditional Banana Leaf Feast • Served Fresh Daily in Vidyanagar, Guntur
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#3D050C] leading-relaxed">
                {vegThaliProduct?.description ||
                  "Wholesome traditional Andhra Bhojanam featuring steamed rice, pappu, sambar, rasam, two seasonal curries, fry, gongura pachadi, curd, papad, and sweet."}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {[
                  "Steamed Rice & Ghee",
                  "Pappu, Sambar & Rasam",
                  "2 Seasonal Curries & Fry",
                  "Gongura Pachadi",
                  "Fresh Curd & Papad",
                  "Traditional Sweet",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-1.5 text-xs sm:text-sm text-[#3D050C] bg-[#FDF7EC] border border-[#5E0B15]/15 rounded-xl px-2.5 py-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#5E0B15] shrink-0" />
                    <span className="font-medium truncate">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <div className="px-4 py-2 rounded-full bg-[#FDF7EC] border border-[#5E0B15]/25">
                  <span className="text-xs text-[#664941] mr-1.5">Veg Thali</span>
                  <span className="font-display text-xl font-bold text-[#5E0B15]">
                    ₹{vegThaliProduct?.price ?? 260}
                  </span>
                </div>

                {vegThaliProduct ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        addItem(vegThaliProduct, {
                          quantity: 1,
                          unitPrice: vegThaliProduct.price,
                        });
                        showToast({
                          title: "Added to Cart",
                          description: `${vegThaliProduct.name} (Aritaku Bhojanam) added.`,
                        });
                      }}
                      className="btn-maroon inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Order Veg Thali</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductModal(vegThaliProduct)}
                      className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <Link
                    href="/menu?category=andhra-specials"
                    prefetch={true}
                    className="btn-maroon inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white"
                  >
                    <span>Order Veg Thali</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 h-64 sm:h-80 lg:h-full min-h-[280px] relative order-1 lg:order-2 bg-[#FDF7EC]">
              <img
                src={vegThaliProduct?.imageUrl || "/images/dishes/andhra-thali.png"}
                alt="Grand Andhra Veg Thali and Aritaku Bhojanam served on banana leaf"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto bg-white/95 backdrop-blur-xs border border-[#5E0B15]/25 rounded-2xl px-3.5 py-2 shadow-md">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#5E0B15]">
                  Authentic Banana Leaf Serving
                </p>
                <p className="text-xs font-semibold text-[#3D050C]">
                  అరిటాకు భోజనం • Pure Veg Andhra Thali
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BANQUET HALL PROMOTION */}
      <section className="py-6 sm:py-10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="maroon-velvet rounded-3xl border-2 border-white/30 overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center text-white">
            <div className="lg:col-span-6 h-56 sm:h-72 lg:h-full min-h-[260px]">
              <img
                src="/images/spaces/banquet-hall.jpg"
                alt="Navya Grand Banquet Hall for Weddings and Celebrations"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 p-6 sm:p-10 text-center lg:text-left space-y-4">
              <p className="font-display italic text-sm sm:text-base text-white/90">
                Celebrate Every Special Moment
              </p>
              <h2 className="heading-section font-display font-bold text-white">
                Banquet Hall
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-lg mx-auto lg:mx-0">
                Perfect venue for Weddings, Receptions, Engagements, Birthdays,
                Corporate Events &amp; Family Celebrations in Guntur with
                custom multi-cuisine catering.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                <button
                  type="button"
                  onClick={openBanquetModal}
                  className="btn-gold inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold cursor-pointer shadow-md"
                >
                  <span>Book Now</span>
                  <ArrowRight className="w-4 h-4 text-[#5E0B15]" />
                </button>
                <Link
                  href="/banquet-hall"
                  prefetch={true}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/60 text-white hover:bg-white/10 text-sm font-semibold transition-colors"
                >
                  <span>Explore Banquet Hall</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6B. HYGIENE & KITCHEN SAFETY STANDARDS HIGHLIGHT (CONTENT & INTERACTIVE LOGIC) */}
      <section className="py-8 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl border border-[#5E0B15]/25 shadow-lg p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Left: Interactive Live Hygiene Protocol Verification Card (No Image) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#5E0B15]/25 bg-[#FDF7EC] shadow-sm">
                <div className="maroon-velvet text-white p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-white text-[#5E0B15] flex items-center justify-center shrink-0 shadow-xs">
                      <ActiveProtocolIcon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] uppercase tracking-wider font-bold text-white/90">
                        {activeProtocol.badge}
                      </p>
                      <h3 className="font-display text-lg font-bold text-white truncate">
                        {activeProtocol.title}
                      </h3>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/20 text-[11px] font-bold text-white shrink-0">
                    {activeHygieneIdx + 1} / {HYGIENE_PROTOCOLS.length}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs bg-white rounded-xl px-3 py-2 border border-[#5E0B15]/15">
                    <span className="font-semibold text-[#664941]">
                      Inspection Cycle:
                    </span>
                    <span className="font-bold text-[#5E0B15]">
                      {activeProtocol.frequency}
                    </span>
                  </div>

                  <p className="text-sm text-[#3D050C] leading-relaxed">
                    {activeProtocol.summary}
                  </p>

                  <ul className="space-y-2">
                    {activeProtocol.checklist.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#3D050C] bg-white rounded-xl px-3 py-2 border border-[#5E0B15]/15"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#5E0B15] shrink-0 mt-0.5" />
                        <span className="font-medium">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Hygiene Overview & Interactive Pillar Selectors */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FDF7EC] border border-[#5E0B15]/25 text-[#5E0B15] text-xs font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Certified Kitchen Hygiene &amp; Food Safety</span>
              </div>

              <h2 className="heading-section font-display font-bold text-[#3D050C]">
                Uncompromised{" "}
                <span className="text-[#5E0B15]">Hygiene Standards</span>
              </h2>

              <p className="text-sm sm:text-base text-[#664941] leading-relaxed">
                Select any safety pillar below to inspect how Navya Grand
                maintains a sanitized, temperature-controlled kitchen using
                RO-purified water, fresh spices, and tamper-evident packaging.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {HYGIENE_PROTOCOLS.map((pillar, idx) => {
                  const Icon = pillar.icon;
                  const isActive = idx === activeHygieneIdx;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setActiveHygieneIdx(idx)}
                      className={`text-left flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer ${
                        isActive
                          ? "bg-[#5E0B15] text-white border-[#5E0B15] shadow-md"
                          : "bg-[#FDF7EC] text-[#3D050C] border-[#5E0B15]/20 hover:border-[#5E0B15]"
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-white text-[#5E0B15]"
                            : "bg-[#5E0B15] text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <h3
                          className={`text-xs sm:text-sm font-bold ${
                            isActive ? "text-white" : "text-[#3D050C]"
                          }`}
                        >
                          {pillar.title}
                        </h3>
                        <p
                          className={`text-xs mt-0.5 leading-snug ${
                            isActive ? "text-white/90" : "text-[#664941]"
                          }`}
                        >
                          {pillar.frequency}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/hygiene-standards"
                  prefetch={true}
                  className="btn-maroon inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white"
                >
                  <span>View Full Hygiene Standards</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/order-now"
                  prefetch={true}
                  className="btn-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold"
                >
                  <span>Order with Confidence</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONIALS SLIDER */}
      <section className="py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3">
              <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#5E0B15]" />
              <h2 className="heading-section font-display font-bold text-[#3D050C]">
                What Our Customers Say
              </h2>
              <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#5E0B15]" />
            </div>
            <p className="text-xs text-[#664941] mt-1">
              Sample guest feedback highlights from Navya Grand patrons
            </p>
          </div>

          <div className="relative">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {[0, 1, 2].map((offset) => {
                const item =
                  testimonials[(testimonialIdx + offset) % testimonials.length];
                return (
                  <article
                    key={`${item.id}-${offset}`}
                    className={`bg-white rounded-2xl border border-[#5E0B15]/20 p-5 shadow-xs flex flex-col justify-between gap-4 ${
                      offset > 0 ? "hidden md:flex" : "flex"
                    }`}
                  >
                    <p className="text-sm text-[#3D050C] italic leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-[#5E0B15]/15">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-[#5E0B15] text-white font-display font-bold flex items-center justify-center shrink-0">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#3D050C]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#664941]">
                            {item.role}
                          </p>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-0.5 text-[#D4A143]"
                        aria-label={`${item.rating} out of 5 stars`}
                      >
                        {Array.from({ length: item.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {testimonials.length > 1 && (
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIdx(
                      (prev) =>
                        (prev - 1 + testimonials.length) % testimonials.length
                    )
                  }
                  aria-label="Previous testimonial"
                  className="w-9 h-9 rounded-full bg-white border border-[#5E0B15]/30 text-[#5E0B15] hover:bg-[#F6EAD4] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-1.5">
                  {testimonials.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTestimonialIdx(idx)}
                      aria-label={`View review ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === testimonialIdx
                          ? "w-6 bg-[#5E0B15]"
                          : "w-2 bg-[#5E0B15]/30"
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setTestimonialIdx(
                      (prev) => (prev + 1) % testimonials.length
                    )
                  }
                  aria-label="Next testimonial"
                  className="w-9 h-9 rounded-full bg-white border border-[#5E0B15]/30 text-[#5E0B15] hover:bg-[#F6EAD4] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
