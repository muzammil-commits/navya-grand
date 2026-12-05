"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Phone,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FileText,
  AlertCircle,
  Building,
  UtensilsCrossed,
} from "lucide-react";
import { BanquetEnquiryForm } from "./ReservationForms";
import type { BanquetPackageDTO } from "@/lib/cms";
import type { ContactInfo } from "@/lib/types";

interface BanquetHallClientProps {
  initialPackages?: BanquetPackageDTO[];
  initialSlides?: Array<{ image: string; title: string; subtitle: string }>;
  initialMenuSheets?: Array<{ label: string; imageUrl: string }>;
  freeVenueOffer?: string;
  guestAdvisory?: string;
  contact?: ContactInfo;
}

const BANQUET_SLIDES = [
  {
    image: "/images/spaces/banquet-hall.jpg",
    title: "Grand Celebrations & Receptions",
    subtitle: "A scintillating ambient crafted for your special day",
  },
  {
    image: "/images/spaces/wedding-arrangements.jpg",
    title: "Air-Conditioned Function Halls",
    subtitle: "300 Capacity & 100 Capacity Halls in Vidyanagar, Guntur",
  },
  {
    image: "/images/spaces/banquet-seating-wide.jpg",
    title: "Deluxe Stage & Ambient Lighting",
    subtitle: "Ideal for Weddings, Engagements, Anniversaries & Birthdays",
  },
  {
    image: "/images/spaces/banquet-round-tables.jpg",
    title: "Round-Table Banquet Dining",
    subtitle: "Flexible circular & theatre seating with dedicated hospitality",
  },
  {
    image: "/images/spaces/banquet-birthday-stage.jpg",
    title: "Birthday & Celebration Stage Decor",
    subtitle: "Custom themed stage setups for birthdays, anniversaries & naming ceremonies",
  },
  {
    image: "/images/spaces/mini-banquet-hall.jpg",
    title: "Mini Banquet & Conference Hall",
    subtitle: "Workshops, training sessions, birthdays & intimate gatherings",
  },
  {
    image: "/images/spaces/banquet-buffet.jpg",
    title: "Exquisite Multi-Cuisine Catering",
    subtitle: "Authentic Andhra, North Indian, and Tandoori banquet spreads",
  },
];

const BANQUET_PLANS = [
  {
    id: "standard-veg",
    title: "Standard Veg. Menu",
    price: 500,
    priceLabel: "500/- Per Plate",
    badge: "Popular Value",
    highlight: false,
    image: "/images/banquet/menu-standard-veg.jpg",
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
    id: "premium-veg",
    title: "Premium Veg. Menu",
    price: 560,
    priceLabel: "560/- Per Plate",
    badge: "Chef's Special",
    highlight: true,
    image: "/images/banquet/menu-premium-veg.jpg",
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
    id: "non-veg",
    title: "Non Veg. Menu",
    price: 800,
    priceLabel: "800/- Per Plate",
    badge: "Signature Feast",
    highlight: true,
    image: "/images/banquet/menu-non-veg.jpg",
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
    id: "breakfast",
    title: "Breakfast Menu",
    price: 175,
    priceLabel: "175/- Per Plate",
    badge: "Morning Events",
    highlight: false,
    image: "/images/banquet/menu-banner.jpg",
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

export function BanquetHallClient({
  initialPackages,
  initialSlides,
  initialMenuSheets,
  freeVenueOffer,
  guestAdvisory,
  contact,
}: BanquetHallClientProps = {}) {
  const slides =
    initialSlides && initialSlides.length > 0 ? initialSlides : BANQUET_SLIDES;
  const plans =
    initialPackages && initialPackages.length > 0
      ? initialPackages.map((p) => ({
          id: p.slug,
          title: p.title,
          price: p.pricePerPlate,
          priceLabel: p.priceLabel,
          badge: p.badge,
          highlight: p.isHighlighted,
          image: p.imageUrl,
          features: p.features,
        }))
      : BANQUET_PLANS;
  const menuSheets =
    initialMenuSheets && initialMenuSheets.length > 0
      ? initialMenuSheets.map((m) => ({ label: m.label, img: m.imageUrl }))
      : [
          { label: "Standard Veg (₹500)", img: "/images/banquet/menu-standard-veg.jpg" },
          { label: "Premium Veg (₹560)", img: "/images/banquet/menu-premium-veg.jpg" },
          { label: "Non-Veg (₹800)", img: "/images/banquet/menu-non-veg.jpg" },
          { label: "Banquets & Conferences", img: "/images/banquet/menu-banner.jpg" },
        ];

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState<number>(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Dynamic automatic image slider
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + slides.length) % slides.length
    );
  };

  const scrollToEnquire = (planTitle?: string) => {
    const el = document.getElementById("enquire");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* 1. HERO SECTION: DYNAMIC AUTO-SLIDING CAROUSEL (ZERO DARK OVERLAYS) */}
      <section
        className="relative group overflow-hidden rounded-2xl border-2 border-[#E6D8C3] bg-white shadow-xl"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Banquet Hall Dynamic Showcase"
      >
        {/* Slides Track — 100% Natural Brightness & Sharpness */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, idx) => (
            <div
              key={slide.image}
              className="w-full shrink-0 aspect-[16/9] sm:aspect-[16/8.5] bg-[#FAF6F0]"
            >
              <img
                src={slide.image}
                alt={slide.title}
                loading={idx === 0 ? "eager" : "lazy"}
                className="w-full h-full object-cover object-center brightness-100 contrast-100 opacity-100 select-none"
              />
            </div>
          ))}
        </div>

        {/* Left Arrow — Crisp Ivory & Maroon Button */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={prevSlide}
            aria-label="Previous banquet photo"
            className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#7A1C1C] border border-[#E6D8C3] shadow-md flex items-center justify-center transition-all hover:scale-105 focus:outline-none cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6 stroke-[2.5]" />
          </button>
        )}

        {/* Right Arrow — Crisp Ivory & Maroon Button */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={nextSlide}
            aria-label="Next banquet photo"
            className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/95 hover:bg-white text-[#7A1C1C] border border-[#E6D8C3] shadow-md flex items-center justify-center transition-all hover:scale-105 focus:outline-none cursor-pointer"
          >
            <ChevronRight className="w-6 h-6 stroke-[2.5]" />
          </button>
        )}

        {/* Clean Pagination Pills at Bottom */}
        {slides.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 backdrop-blur-sm border border-[#E6D8C3] shadow-sm">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === idx
                    ? "w-7 bg-[#7A1C1C]"
                    : "w-2.5 bg-[#D6C3A5] hover:bg-[#B89B72]"
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. EXACT ORIGINAL CONTENT COPY-PASTE FROM OLD SITE */}
      <section className="bg-white rounded-3xl border border-[#5E0B15]/20 p-6 sm:p-10 shadow-md space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-[#5E0B15]">
            Vidyanagar, Guntur City
          </span>
          <h2 className="heading-section font-display font-bold text-[#3D050C]">
            Banquets &amp; Conferences
          </h2>
          <div className="w-24 h-0.5 bg-[#5E0B15] mx-auto" />
        </div>

        <div className="prose prose-sm sm:prose-base max-w-none text-[#3D050C] space-y-4 leading-relaxed">
          <p>
            &ldquo;<strong>NAVYA GRAND</strong>&rdquo; Banquet halls have emerged as the perfect venues option for any event. Their names are getting synchronized with good food, accommodation, location, and a scintillating ambient that could not be evolved anywhere else and why not? Advantages of Navya Grand Banquet halls can be easily seen as they gained popularity because of their ability to hold every kind of event whether it is your child&apos;s birthday, your pre-wedding ceremony or a simple graduation party. The entire set up of sitting and dining at a banquet is very likable and people get the chance to socialize easily within such a jolly atmosphere.
          </p>

          <p>
            <strong>NAVYA GRAND Banquet Halls</strong> provide the best site for organizing various events such as : <em>Birthday, Wedding Ceremony, Anniversary, Bachelorette party, Graduation Ceremony, Farewells or Welcome Ceremony, Baby Shower, Corporate events like Seminar, Workshop, Lectures, Training etc. and Festive Event</em>. Now you have the occasion at your hand and the perfect venue where it is to be hosted is - &ldquo;Navya Grand&rdquo;.
          </p>

          <p>
            When you shop around for a banquet hall, look for: <strong>Capacity, Interiors with sure themes, maintenance, and the article of piece of furniture, the Location and other amenities</strong> to sweeten the deal. Along with Covid Preventive Measures and sure you will find &ldquo;<strong>NAVYA GRAND</strong>&rdquo; a perfect match to that.
          </p>
        </div>

        {/* Free Venue Offer Callout */}
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-[#FDF7EC] border-2 border-[#5E0B15]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#5E0B15] text-white flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#5E0B15]">
                Special Free Venue Booking Offer
              </h3>
              <p className="text-sm text-[#664941]">
                {freeVenueOffer ||
                  "For booking venues we offer FREE venue when you have 50 or more guests. Offer the following 3 kinds of menu..."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => scrollToEnquire()}
            className="btn-maroon px-6 py-2.5 rounded-full text-sm font-bold shrink-0 cursor-pointer shadow-md"
          >
            Claim Offer
          </button>
        </div>
      </section>

      {/* 3. PLANS AS PER OLD WEBSITE */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-[#5E0B15]">
            Transparent Catering Packages
          </span>
          <h2 className="heading-section font-display font-bold text-[#3D050C]">
            Banquet Menu Plans
          </h2>
          <p className="text-sm text-[#664941]">
            Same authentic pricing and generous servings trusted across Guntur for over 12 years.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl border-2 ${
                plan.highlight
                  ? "bg-white border-[#5E0B15] relative shadow-md"
                  : "bg-white border-[#5E0B15]/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      plan.highlight
                        ? "bg-[#5E0B15] text-white shadow-xs"
                        : "bg-[#FDF7EC] text-[#5E0B15] border border-[#5E0B15]/30"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#3D050C]">
                  {plan.title}
                </h3>

                <div className="mt-3 mb-4 pb-4 border-b border-[#5E0B15]/20">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-[#5E0B15]">
                    {plan.priceLabel}
                  </span>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-[#3D050C]">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#5E0B15] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#5E0B15]/15 space-y-2">
                <button
                  type="button"
                  onClick={() => scrollToEnquire(plan.title)}
                  className="btn-maroon w-full py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-md"
                >
                  Book This Plan
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxImage(plan.image)}
                  className="w-full text-center text-xs font-semibold text-[#5E0B15] hover:text-[#4B0710] py-1 inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>View Menu Sheet</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. MENU DISPLAY: SAME AS OLD WEBSITE */}
      <section className="bg-white rounded-3xl border border-[#5E0B15]/20 p-6 sm:p-10 shadow-md space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-[#5E0B15]">
            Official Printed Cards
          </span>
          <h2 className="heading-section font-display font-bold text-[#3D050C]">
            Menu Display (Old Site Authentic Sheets)
          </h2>
          <p className="text-sm text-[#664941]">
            Click any menu sheet below to view full-resolution printed items and courses.
          </p>
        </div>

        {/* Tab Selector for Menus */}
        <div className="flex flex-wrap items-center justify-center gap-2 pb-2">
          {menuSheets.map((tab, idx) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveMenuTab(idx)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeMenuTab === idx
                  ? "bg-[#5E0B15] text-white shadow-md border border-[#5E0B15]"
                  : "bg-[#FDF7EC] text-[#3D050C] border border-[#5E0B15]/25 hover:bg-[#F6EAD4] hover:text-[#5E0B15]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Menu Sheet Showcase */}
        <div
          className="relative rounded-2xl overflow-hidden border-2 border-[#5E0B15]/30 bg-black/5 shadow-xl max-w-3xl mx-auto cursor-pointer group"
          onClick={() => {
            setLightboxImage(menuSheets[activeMenuTab]?.img || menuSheets[0]?.img || null);
          }}
        >
          <img
            src={menuSheets[activeMenuTab]?.img || menuSheets[0]?.img}
            alt="Navya Grand Banquet Menu Sheet"
            className="w-full h-auto object-contain max-h-[700px] transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 rounded-full bg-[#5E0B15] text-white text-xs font-bold shadow-lg">
              Click to View Full Size
            </span>
          </div>
        </div>

        {/* Guest Advisory Note from old site */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FDF7EC] border border-[#5E0B15]/30 flex items-start gap-3 text-[#3D050C]">
          <AlertCircle className="w-5 h-5 shrink-0 text-[#5E0B15] mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
            <p className="font-bold text-[#5E0B15]">Important Guest Advisory:</p>
            <p className="text-[#664941]">
              {guestAdvisory ||
                "Note: We Request the Hon'ble guests to look after and take care of the ornaments wore by their Children. Management will not bear any responsiblity in loss of such items."}
            </p>
            <p className="pt-1 font-semibold text-[#3D050C] flex flex-wrap items-center gap-2">
              <span>For Booking BANQUETS Halls Call Us :</span>
              <a href={`tel:${contact?.landline || "0863-2222100"}`} className="text-[#5E0B15] hover:underline">
                {contact?.landline || "0863-2222100"}
              </a>
              <span>,</span>
              <a href={`tel:${contact?.primaryPhone || "+918500212200"}`} className="text-[#5E0B15] hover:underline">
                {contact?.primaryPhone || "+91 8500212200"}
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* 5. ENQUIRY SECTION: SET AS THE LAST SECTION */}
      <section
        id="enquire"
        className="bg-white rounded-3xl border-2 border-[#5E0B15]/30 p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-24"
      >
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FDF7EC] border border-[#5E0B15]/30 text-xs font-bold text-[#5E0B15]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Banquet Booking Enquiry</span>
          </div>
          <h2 className="heading-section font-display font-bold text-[#3D050C]">
            Plan Your Grand Event with Us
          </h2>
          <p className="text-sm text-[#664941] leading-relaxed">
            Share your event date, expected guest count, and catering preferences. Our banquet coordinator will reach out with customized hall layout options, menu tastings, and dates.
          </p>

          <div className="space-y-3 pt-2 text-sm text-[#3D050C]">
            <div className="flex items-center gap-2.5">
              <Building className="w-4 h-4 text-[#5E0B15] shrink-0" />
              <span><strong>Hall 1:</strong> 300 Capacity • <strong>Hall 2:</strong> 100 Capacity</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#5E0B15] shrink-0" />
              <span>Morning, Evening, or Full-Day Slot Available</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#5E0B15] shrink-0" />
              <span>Direct Hotline: <strong>0863-2222100</strong> / <strong>+91 8500212200</strong></span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FDF7EC] border border-[#5E0B15]/20 text-xs text-[#664941] space-y-1">
            <p className="font-bold text-[#5E0B15]">Location &amp; Landmark:</p>
            <p>Bolla&apos;s Mansion, Beside Don Bosco School, Vidyanagar Main Road, Guntur - 522007.</p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <BanquetEnquiryForm />
        </div>
      </section>

      {/* Lightbox Modal for Full Size Menu Sheets */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
            >
              ✕
            </button>
            <img
              src={lightboxImage}
              alt="Full Size Banquet Menu"
              className="w-full h-auto max-h-[85vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}
