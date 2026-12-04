"use client";

import React, { useEffect, useState } from "react";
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
    <div className="w-full">
      {/* 1. HERO SLIDER */}
      <section
        className="relative w-full overflow-hidden bg-[#292929] min-h-[500px] sm:min-h-[540px] md:min-h-[520px] lg:min-h-[580px] flex items-center"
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
                className="absolute inset-0 md:bg-gradient-to-r md:from-black/90 md:via-[#C91D0B]/60 md:to-transparent bg-gradient-to-b from-black/85 via-[#C91D0B]/50 to-black/80"
              />
              {/* Subtle warm glow */}
              <div className="absolute inset-0 bg-radial from-[#FF4A00]/15 via-transparent to-transparent animate-glow-pulse pointer-events-none" />
            </div>
          );
        })}

        {/* Hero Foreground Copy */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-12 sm:py-16 pb-20 sm:pb-24">
          <div className="max-w-xl text-center md:text-left mx-auto md:mx-0">
            <div className="inline-flex items-center gap-2.5 text-xs sm:text-sm uppercase tracking-[0.22em] text-[#FFF8F5] font-bold mb-2">
              <span className="hidden sm:inline-block w-8 h-[2px] bg-[#FF2B0B]" />
              <span>{currentSlide.eyebrow}</span>
              <span className="hidden sm:inline-block w-8 h-[2px] bg-[#FF2B0B]" />
            </div>

            <h1 className="heading-hero font-display font-bold text-white drop-shadow-[0_3px_14px_rgba(0,0,0,0.7)]">
              {currentSlide.title}
            </h1>

            <p className="mt-2 sm:mt-3 font-display italic text-base sm:text-xl lg:text-2xl text-[#FFF8F5] drop-shadow-sm">
              {currentSlide.subtitle}
            </p>

            <div className="mt-3 sm:mt-4 inline-block px-4 py-1.5 rounded-full bg-[#FF2B0B]/85 border border-white/30 text-[11px] sm:text-sm text-white font-semibold tracking-wide shadow-md">
              {currentSlide.tagline}
            </div>

            <div className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <Link
                href={currentSlide.ctaPrimaryHref}
                prefetch={true}
                className="btn-primary inline-flex items-center gap-2 px-6 sm:px-8 py-3 rounded-full text-sm sm:text-base font-bold shadow-lg transition-transform active:scale-95"
              >
                <span>{currentSlide.ctaPrimaryLabel}</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>

              {currentSlide.ctaSecondaryHref === "/book-a-table" ? (
                <button
                  type="button"
                  onClick={openBookingModal}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] border border-white/60 text-sm sm:text-base font-bold backdrop-blur-xs transition-all cursor-pointer shadow-md"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>{currentSlide.ctaSecondaryLabel}</span>
                </button>
              ) : (
                <Link
                  href={currentSlide.ctaSecondaryHref}
                  prefetch={true}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] border border-white/60 text-sm sm:text-base font-bold backdrop-blur-xs transition-all cursor-pointer shadow-md"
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
                    ? "w-8 h-2.5 bg-[#FF2B0B] shadow-md"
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
              className="w-9 h-9 rounded-full bg-black/40 hover:bg-[#FF2B0B] text-white flex items-center justify-center border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={nextHeroSlide}
              aria-label="Next Slide"
              className="w-9 h-9 rounded-full bg-black/40 hover:bg-[#FF2B0B] text-white flex items-center justify-center border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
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
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#FF2B0B]" />
            <h2 className="heading-section font-display font-bold text-[#292929] text-center">
              Our Services
            </h2>
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#FF2B0B]" />
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {siteContent.services.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-2xl border border-[#FF2B0B]/20 p-4 sm:p-5 text-center shadow-xs hover:shadow-lg hover:border-[#FF2B0B] transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#FF2B0B] text-white flex items-center justify-center shadow-md group-hover:scale-105 group-hover:bg-[#C91D0B] transition-all">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <h3 className="mt-3.5 font-display text-base sm:text-lg font-bold text-[#292929] group-hover:text-[#FF2B0B] transition-colors leading-snug">
                    {service.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#666666] leading-relaxed line-clamp-3">
                    {service.shortDescription}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => openServiceModal(service)}
                  className="mt-4 inline-flex items-center justify-center gap-1 text-xs font-bold text-[#FF2B0B] hover:text-[#C91D0B] cursor-pointer"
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
          <div className="bg-white rounded-3xl border border-[#FF2B0B]/20 shadow-md p-4 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#FF2B0B]/30 shadow-lg aspect-[16/10]">
                <img
                  src={siteContent.about.imageUrl}
                  alt="Navya Grand Fine Dining Restaurant Interior"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <h2 className="heading-section font-display font-bold text-[#292929]">
                About{" "}
                <span className="text-[#FF2B0B]">Navya Grand</span>
              </h2>
              <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
                {siteContent.about.summary}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {siteContent.about.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="flex flex-col items-center text-center p-2.5 rounded-xl bg-[#FFF8F5] border border-[#FF2B0B]/20"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#FF2B0B]/10 text-[#FF2B0B] flex items-center justify-center mb-1.5">
                      <PillarIcon icon={pillar.icon} />
                    </span>
                    <span className="text-xs font-bold text-[#292929] leading-tight">
                      {pillar.title}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/about"
                  prefetch={true}
                  className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold shadow-md"
                >
                  <span>Know More</span>
                  <ArrowRight className="w-4 h-4 text-white" />
                </Link>
                <Link
                  href="/hygiene-standards"
                  prefetch={true}
                  className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-sm"
                >
                  <span>Hygiene Standards</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SIGNATURE FLAVOURS – ORANGE-RED WAVE SECTION */}
      <section className="relative my-6 sm:my-10">
        {/* Top Wave */}
        <div className="w-full overflow-hidden leading-none -mb-px">
          <svg
            viewBox="0 0 1440 50"
            className="w-full h-6 sm:h-10 block"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,30 C420,0 1020,55 1440,16 L1440,50 L0,50 Z"
              fill="#FF2B0B"
            />
          </svg>
        </div>

        <div className="bg-gradient-to-r from-[#FF2B0B] via-[#F51F0A] to-[#C91D0B] text-white py-10 sm:py-14 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-4 space-y-4 text-center lg:text-left">
              <p className="text-xs uppercase tracking-[0.24em] text-white/90 font-bold">
                Signature Flavours
              </p>
              <h2 className="heading-section font-display font-bold text-white">
                A Taste of Tradition
              </h2>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-md mx-auto lg:mx-0">
                Authentic Andhra flavours, slow-cooked dum biryanis, and
                hand-ground Guntur spices crafted with care and served with
                pride.
              </p>
              <div className="pt-1">
                <Link
                  href="/menu"
                  prefetch={true}
                  className="btn-secondary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold shadow-md hover:bg-white hover:text-[#FF2B0B]"
                >
                  <span>Explore Our Menu</span>
                  <ArrowRight className="w-4 h-4 text-[#FF2B0B]" />
                </Link>
              </div>
            </div>

            {/* Center Biryani Feature */}
            <div className="lg:col-span-4 flex justify-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-2 bg-gradient-to-br from-white via-[#FFF8F5] to-white/70 shadow-[0_12px_40px_rgba(0,0,0,0.35)]">
                <img
                  src="/images/dishes/chicken-biryani.png"
                  alt="Navya Grand Signature Copper Pot Chicken Biryani"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
            </div>

            {/* Right Featured Dishes List */}
            <div className="lg:col-span-4 space-y-3">
              {signatureProducts.slice(0, 4).map((dish) => (
                <div
                  key={dish.id}
                  onClick={() => openProductModal(dish)}
                  className="flex items-center justify-between gap-3 p-2.5 pr-3 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 backdrop-blur-xs transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="w-12 h-12 rounded-full object-cover border border-white shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm sm:text-base text-white truncate">
                        {dish.name}
                      </h3>
                      <p className="text-xs font-bold text-white/90">
                        ₹{dish.price}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAddSignature(e, dish)}
                    aria-label={`Add ${dish.name} to cart`}
                    className="w-9 h-9 rounded-full bg-white hover:bg-[#FFF8F5] text-[#FF2B0B] flex items-center justify-center shrink-0 transition-colors cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4 text-[#FF2B0B]" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Wave Transition to Page */}
        <div className="w-full overflow-hidden leading-none -mt-px">
          <svg
            viewBox="0 0 1440 50"
            className="w-full h-6 sm:h-10 block"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0,0 L1440,0 L1440,24 C1020,54 420,4 0,34 Z"
              fill="#C91D0B"
            />
            <path
              d="M0,34 C420,4 1020,54 1440,24 L1440,31 C1020,60 420,12 0,41 Z"
              fill="#FFF8F5"
            />
          </svg>
        </div>
      </section>

      {/* 5. OUR SPECIALS – CATEGORY CARDS */}
      <section className="py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-3 mb-7 sm:mb-9">
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#FF2B0B]" />
            <h2 className="heading-section font-display font-bold text-[#292929] text-center">
              Our Specials
            </h2>
            <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#FF2B0B]" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {SPECIALS_MAP.map((cat) => (
              <Link
                key={cat.name}
                href={`/menu?category=${cat.slug}`}
                prefetch={true}
                className="group rounded-2xl overflow-hidden bg-white border border-[#FF2B0B]/20 shadow-xs hover:shadow-lg hover:border-[#FF2B0B] transition-all flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#FFEFEA]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="bg-[#FF2B0B] group-hover:bg-[#C91D0B] transition-colors py-2.5 px-2 text-center">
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
          <div className="bg-white rounded-3xl border border-[#FF2B0B]/25 shadow-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 p-5 sm:p-8 lg:p-10 space-y-4 order-2 lg:order-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <VegBadge vegType="veg" showLabel />
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F5] border border-[#FF2B0B]/25 text-[#FF2B0B] text-xs font-bold">
                  <Leaf className="w-3.5 h-3.5" />
                  <span>Aritaku Bhojanam • Banana Leaf Meals</span>
                </span>
              </div>

              <div className="space-y-1">
                <h2 className="heading-section font-display font-bold text-[#292929]">
                  Grand Andhra Veg Thali &amp;{" "}
                  <span className="text-[#FF2B0B]">Aritaku Bhojanam</span>
                </h2>
                <p className="text-xs sm:text-sm font-semibold text-[#666666]">
                  Traditional Banana Leaf Feast • Served Fresh Daily in Vidyanagar, Guntur
                </p>
              </div>

              <p className="text-sm sm:text-base text-[#292929] leading-relaxed">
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
                    className="flex items-center gap-1.5 text-xs sm:text-sm text-[#292929] bg-[#FFF8F5] border border-[#FF2B0B]/15 rounded-xl px-2.5 py-2"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#FF2B0B] shrink-0" />
                    <span className="font-medium truncate">{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <div className="px-4 py-2 rounded-full bg-[#FFF8F5] border border-[#FF2B0B]/25">
                  <span className="text-xs text-[#666666] mr-1.5">Veg Thali</span>
                  <span className="font-display text-xl font-bold text-[#FF2B0B]">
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
                      className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Order Veg Thali</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openProductModal(vegThaliProduct)}
                      className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold cursor-pointer"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <Link
                    href="/menu?category=andhra-specials"
                    prefetch={true}
                    className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white"
                  >
                    <span>Order Veg Thali</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>

            <div className="lg:col-span-6 h-64 sm:h-80 lg:h-full min-h-[280px] relative order-1 lg:order-2 bg-[#FFF8F5]">
              <img
                src={vegThaliProduct?.imageUrl || "/images/dishes/andhra-thali.png"}
                alt="Grand Andhra Veg Thali and Aritaku Bhojanam served on banana leaf"
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-3 left-3 right-3 sm:left-4 sm:right-auto bg-white/95 backdrop-blur-xs border border-[#FF2B0B]/25 rounded-2xl px-3.5 py-2 shadow-md">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#FF2B0B]">
                  Authentic Banana Leaf Serving
                </p>
                <p className="text-xs font-semibold text-[#292929]">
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
          <div className="bg-gradient-to-r from-[#FF2B0B] via-[#F51F0A] to-[#C91D0B] rounded-3xl border-2 border-white/30 overflow-hidden shadow-xl grid grid-cols-1 lg:grid-cols-12 items-center text-white">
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
                  className="btn-secondary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold cursor-pointer shadow-md"
                >
                  <span>Book Now</span>
                  <ArrowRight className="w-4 h-4 text-[#FF2B0B]" />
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
          <div className="bg-white rounded-3xl border border-[#FF2B0B]/25 shadow-lg p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            {/* Left: Interactive Live Hygiene Protocol Verification Card (No Image) */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-[#FF2B0B]/25 bg-[#FFF8F5] shadow-sm">
                <div className="bg-gradient-to-r from-[#FF2B0B] via-[#F51F0A] to-[#C91D0B] text-white p-4 sm:p-5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-white text-[#FF2B0B] flex items-center justify-center shrink-0 shadow-xs">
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
                  <div className="flex items-center justify-between text-xs bg-white rounded-xl px-3 py-2 border border-[#FF2B0B]/15">
                    <span className="font-semibold text-[#666666]">
                      Inspection Cycle:
                    </span>
                    <span className="font-bold text-[#FF2B0B]">
                      {activeProtocol.frequency}
                    </span>
                  </div>

                  <p className="text-sm text-[#292929] leading-relaxed">
                    {activeProtocol.summary}
                  </p>

                  <ul className="space-y-2">
                    {activeProtocol.checklist.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs sm:text-sm text-[#292929] bg-white rounded-xl px-3 py-2 border border-[#FF2B0B]/15"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#FF2B0B] shrink-0 mt-0.5" />
                        <span className="font-medium">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right: Hygiene Overview & Interactive Pillar Selectors */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF8F5] border border-[#FF2B0B]/25 text-[#FF2B0B] text-xs font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Certified Kitchen Hygiene &amp; Food Safety</span>
              </div>

              <h2 className="heading-section font-display font-bold text-[#292929]">
                Uncompromised{" "}
                <span className="text-[#FF2B0B]">Hygiene Standards</span>
              </h2>

              <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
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
                          ? "bg-[#FF2B0B] text-white border-[#FF2B0B] shadow-md"
                          : "bg-[#FFF8F5] text-[#292929] border-[#FF2B0B]/20 hover:border-[#FF2B0B]"
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          isActive
                            ? "bg-white text-[#FF2B0B]"
                            : "bg-[#FF2B0B] text-white"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <h3
                          className={`text-xs sm:text-sm font-bold ${
                            isActive ? "text-white" : "text-[#292929]"
                          }`}
                        >
                          {pillar.title}
                        </h3>
                        <p
                          className={`text-xs mt-0.5 leading-snug ${
                            isActive ? "text-white/90" : "text-[#666666]"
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
                  className="btn-primary inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-bold text-white"
                >
                  <span>View Full Hygiene Standards</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/order-now"
                  prefetch={true}
                  className="btn-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold"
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
              <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-r from-transparent to-[#FF2B0B]" />
              <h2 className="heading-section font-display font-bold text-[#292929]">
                What Our Customers Say
              </h2>
              <span className="hidden sm:block w-16 md:w-28 h-[2px] bg-gradient-to-l from-transparent to-[#FF2B0B]" />
            </div>
            <p className="text-xs text-[#666666] mt-1">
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
                    className={`bg-white rounded-2xl border border-[#FF2B0B]/20 p-5 shadow-xs flex flex-col justify-between gap-4 ${
                      offset > 0 ? "hidden md:flex" : "flex"
                    }`}
                  >
                    <p className="text-sm text-[#292929] italic leading-relaxed">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                    <div className="flex items-center justify-between pt-3 border-t border-[#FF2B0B]/15">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-[#FF2B0B] text-white font-display font-bold flex items-center justify-center shrink-0">
                          {item.name.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#292929]">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-[#666666]">
                            {item.role}
                          </p>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-0.5 text-[#FF4A00]"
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
                  className="w-9 h-9 rounded-full bg-white border border-[#FF2B0B]/30 text-[#FF2B0B] hover:bg-[#FFEFEA] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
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
                          ? "w-6 bg-[#FF2B0B]"
                          : "w-2 bg-[#FF2B0B]/30"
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
                  className="w-9 h-9 rounded-full bg-white border border-[#FF2B0B]/30 text-[#FF2B0B] hover:bg-[#FFEFEA] flex items-center justify-center cursor-pointer transition-colors shadow-xs"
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
