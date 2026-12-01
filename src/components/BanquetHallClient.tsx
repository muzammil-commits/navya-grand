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

export function BanquetHallClient() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeMenuTab, setActiveMenuTab] = useState<number>(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Dynamic automatic image slider
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % BANQUET_SLIDES.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPaused]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % BANQUET_SLIDES.length);
  };

  const prevSlide = () => {
    setCurrentSlide(
      (prev) => (prev - 1 + BANQUET_SLIDES.length) % BANQUET_SLIDES.length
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
      {/* 1. HERO SECTION: DYNAMIC AUTO-SLIDING GRAND CAROUSEL */}
      <section
        className="relative w-full overflow-hidden bg-[#292929] rounded-3xl border-2 border-[#FF2B0B]/40 shadow-2xl min-h-[420px] sm:min-h-[500px] lg:min-h-[560px] flex items-center"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        aria-label="Banquet Hall Dynamic Showcase"
      >
        {/* Background Slides with smooth fade */}
        {BANQUET_SLIDES.map((slide, idx) => (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === currentSlide ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover object-center filter brightness-90"
            />
            {/* Orange-Red Vignette & Gradient Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-[#C91D0B]/60 to-transparent" />
          </div>
        ))}

        {/* Hero Content Overlay */}
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-8 py-10 lg:py-16 w-full">
          <div className="max-w-2xl space-y-4 sm:space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF2B0B] border border-white/40 text-xs font-bold text-white shadow-md backdrop-blur-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Navya Grand Function Halls &amp; Banquets</span>
            </div>

            <h1 className="heading-hero font-display font-bold text-white leading-tight drop-shadow-md">
              {BANQUET_SLIDES[currentSlide].title}
            </h1>

            <p className="text-base sm:text-lg text-white/95 max-w-xl leading-relaxed drop-shadow-xs">
              {BANQUET_SLIDES[currentSlide].subtitle}
            </p>

            {/* Special Venue Offer Banner */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-[#FF2B0B]/90 border border-white/40 backdrop-blur-md shadow-lg">
              <p className="text-xs sm:text-sm font-semibold text-white flex items-center gap-2">
                <Building className="w-4 h-4 shrink-0 text-white" />
                <span>
                  For booking venues we offer <strong className="underline">FREE venue</strong> when you have 50 or more guests!
                </span>
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => scrollToEnquire()}
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold shadow-lg hover:shadow-xl transition-all cursor-pointer"
              >
                <span>Book Banquet Hall</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>

              <a
                href="tel:+918500212200"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] border border-white/60 text-sm font-bold backdrop-blur-xs transition-all shadow-md"
              >
                <Phone className="w-4 h-4" />
                <span>+91 8500212200</span>
              </a>
            </div>
          </div>
        </div>

        {/* Carousel Navigation Arrows */}
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous Slide"
          className="absolute left-3 sm:left-6 z-30 p-2 sm:p-3 rounded-full bg-black/50 hover:bg-[#FF2B0B] text-white border border-white/40 backdrop-blur-xs transition-all cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next Slide"
          className="absolute right-3 sm:right-6 z-30 p-2 sm:p-3 rounded-full bg-black/50 hover:bg-[#FF2B0B] text-white border border-white/40 backdrop-blur-xs transition-all cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Slide Indicator Dots */}
        <div className="absolute bottom-4 left-0 right-0 z-30 flex items-center justify-center gap-2">
          {BANQUET_SLIDES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`transition-all rounded-full cursor-pointer ${
                idx === currentSlide
                  ? "w-8 h-2.5 bg-[#FF2B0B] shadow-sm"
                  : "w-2.5 h-2.5 bg-white/50 hover:bg-white/80"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. EXACT ORIGINAL CONTENT COPY-PASTE FROM OLD SITE */}
      <section className="bg-white rounded-3xl border border-[#FF2B0B]/20 p-6 sm:p-10 shadow-md space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs uppercase font-bold tracking-widest text-[#FF2B0B]">
            Vidyanagar, Guntur City
          </span>
          <h2 className="heading-section font-display font-bold text-[#292929]">
            Banquets &amp; Conferences
          </h2>
          <div className="w-24 h-0.5 bg-[#FF2B0B] mx-auto" />
        </div>

        <div className="prose prose-sm sm:prose-base max-w-none text-[#292929] space-y-4 leading-relaxed">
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
        <div className="mt-6 p-4 sm:p-5 rounded-2xl bg-[#FFF8F5] border-2 border-[#FF2B0B]/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#FF2B0B] text-white flex items-center justify-center shrink-0 shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#FF2B0B]">
                Special Free Venue Booking Offer
              </h3>
              <p className="text-sm text-[#666666]">
                For booking venues we offer <strong>FREE venue</strong> when you have 50 or more guests. Offer the following 3 kinds of menu...
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => scrollToEnquire()}
            className="btn-primary px-6 py-2.5 rounded-full text-sm font-bold shrink-0 cursor-pointer shadow-md"
          >
            Claim Offer
          </button>
        </div>
      </section>

      {/* 3. PLANS AS PER OLD WEBSITE */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-[#FF2B0B]">
            Transparent Catering Packages
          </span>
          <h2 className="heading-section font-display font-bold text-[#292929]">
            Banquet Menu Plans
          </h2>
          <p className="text-sm text-[#666666]">
            Same authentic pricing and generous servings trusted across Guntur for over 12 years.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {BANQUET_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl border-2 ${
                plan.highlight
                  ? "bg-white border-[#FF2B0B] relative shadow-md"
                  : "bg-white border-[#FF2B0B]/20"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      plan.highlight
                        ? "bg-[#FF2B0B] text-white shadow-xs"
                        : "bg-[#FFF8F5] text-[#FF2B0B] border border-[#FF2B0B]/30"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#292929]">
                  {plan.title}
                </h3>

                <div className="mt-3 mb-4 pb-4 border-b border-[#FF2B0B]/20">
                  <span className="font-display text-2xl sm:text-3xl font-bold text-[#FF2B0B]">
                    {plan.priceLabel}
                  </span>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-[#292929]">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#FF2B0B] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-[#FF2B0B]/15 space-y-2">
                <button
                  type="button"
                  onClick={() => scrollToEnquire(plan.title)}
                  className="btn-primary w-full py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-md"
                >
                  Book This Plan
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxImage(plan.image)}
                  className="w-full text-center text-xs font-semibold text-[#FF2B0B] hover:text-[#C91D0B] py-1 inline-flex items-center justify-center gap-1 cursor-pointer"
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
      <section className="bg-white rounded-3xl border border-[#FF2B0B]/20 p-6 sm:p-10 shadow-md space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs uppercase font-bold tracking-widest text-[#FF2B0B]">
            Official Printed Cards
          </span>
          <h2 className="heading-section font-display font-bold text-[#292929]">
            Menu Display (Old Site Authentic Sheets)
          </h2>
          <p className="text-sm text-[#666666]">
            Click any menu sheet below to view full-resolution printed items and courses.
          </p>
        </div>

        {/* Tab Selector for Menus */}
        <div className="flex flex-wrap items-center justify-center gap-2 pb-2">
          {[
            { label: "Standard Veg (₹500)", img: "/images/banquet/menu-standard-veg.jpg" },
            { label: "Premium Veg (₹560)", img: "/images/banquet/menu-premium-veg.jpg" },
            { label: "Non-Veg (₹800)", img: "/images/banquet/menu-non-veg.jpg" },
            { label: "Banquets & Conferences", img: "/images/banquet/menu-banner.jpg" },
          ].map((tab, idx) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveMenuTab(idx)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeMenuTab === idx
                  ? "bg-[#FF2B0B] text-white shadow-md border border-[#FF2B0B]"
                  : "bg-[#FFF8F5] text-[#292929] border border-[#FF2B0B]/25 hover:bg-[#FFEFEA] hover:text-[#FF2B0B]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active Menu Sheet Showcase */}
        <div
          className="relative rounded-2xl overflow-hidden border-2 border-[#FF2B0B]/30 bg-black/5 shadow-xl max-w-3xl mx-auto cursor-pointer group"
          onClick={() => {
            const tabs = [
              "/images/banquet/menu-standard-veg.jpg",
              "/images/banquet/menu-premium-veg.jpg",
              "/images/banquet/menu-non-veg.jpg",
              "/images/banquet/menu-banner.jpg",
            ];
            setLightboxImage(tabs[activeMenuTab]);
          }}
        >
          <img
            src={
              [
                "/images/banquet/menu-standard-veg.jpg",
                "/images/banquet/menu-premium-veg.jpg",
                "/images/banquet/menu-non-veg.jpg",
                "/images/banquet/menu-banner.jpg",
              ][activeMenuTab]
            }
            alt="Navya Grand Banquet Menu Sheet"
            className="w-full h-auto object-contain max-h-[700px] transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 rounded-full bg-[#FF2B0B] text-white text-xs font-bold shadow-lg">
              Click to View Full Size
            </span>
          </div>
        </div>

        {/* Guest Advisory Note from old site */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FFF8F5] border border-[#FF2B0B]/30 flex items-start gap-3 text-[#292929]">
          <AlertCircle className="w-5 h-5 shrink-0 text-[#FF2B0B] mt-0.5" />
          <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
            <p className="font-bold text-[#FF2B0B]">Important Guest Advisory:</p>
            <p className="text-[#666666]">
              Note: We Request the Hon&apos;ble guests to look after and take care of the ornaments wore by their Children. Management will not bear any responsiblity in loss of such items.
            </p>
            <p className="pt-1 font-semibold text-[#292929] flex flex-wrap items-center gap-2">
              <span>For Booking BANQUETS Halls Call Us :</span>
              <a href="tel:0863-2222100" className="text-[#FF2B0B] hover:underline">0863-2222100</a>
              <span>,</span>
              <a href="tel:+918500212200" className="text-[#FF2B0B] hover:underline">+91 8500212200</a>
            </p>
          </div>
        </div>
      </section>

      {/* 5. ENQUIRY SECTION: SET AS THE LAST SECTION */}
      <section
        id="enquire"
        className="bg-white rounded-3xl border-2 border-[#FF2B0B]/30 p-6 sm:p-10 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 scroll-mt-24"
      >
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF8F5] border border-[#FF2B0B]/30 text-xs font-bold text-[#FF2B0B]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Banquet Booking Enquiry</span>
          </div>
          <h2 className="heading-section font-display font-bold text-[#292929]">
            Plan Your Grand Event with Us
          </h2>
          <p className="text-sm text-[#666666] leading-relaxed">
            Share your event date, expected guest count, and catering preferences. Our banquet coordinator will reach out with customized hall layout options, menu tastings, and dates.
          </p>

          <div className="space-y-3 pt-2 text-sm text-[#292929]">
            <div className="flex items-center gap-2.5">
              <Building className="w-4 h-4 text-[#FF2B0B] shrink-0" />
              <span><strong>Hall 1:</strong> 300 Capacity • <strong>Hall 2:</strong> 100 Capacity</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#FF2B0B] shrink-0" />
              <span>Morning, Evening, or Full-Day Slot Available</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-[#FF2B0B] shrink-0" />
              <span>Direct Hotline: <strong>0863-2222100</strong> / <strong>+91 8500212200</strong></span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#FFF8F5] border border-[#FF2B0B]/20 text-xs text-[#666666] space-y-1">
            <p className="font-bold text-[#FF2B0B]">Location &amp; Landmark:</p>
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
