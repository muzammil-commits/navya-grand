import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Sparkles,
  ThermometerSnowflake,
  Droplets,
  PackageCheck,
  CheckCircle2,
  ArrowRight,
  Award,
} from "lucide-react";
import { PageHeaderBanner } from "@/components/PageHeaderBanner";
import { getPublishedHygiene } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hygiene Standards & Food Safety | Navya Grand Guntur",
  description:
    "Explore Navya Grand's certified kitchen hygiene practices, fresh ingredient sourcing, food safety protocols, and daily sanitization in Vidyanagar, Guntur.",
};

const STANDARDS = [
  {
    icon: Sparkles,
    title: "Daily Kitchen Sanitization",
    description:
      "Stainless-steel prep counters, cooking vessels, and cutting stations are thoroughly cleaned and sanitized before and after every service shift.",
  },
  {
    icon: ShieldCheck,
    title: "Chef & Staff Grooming",
    description:
      "Our culinary and service staff follow strict hand-washing routines and wear clean uniforms, aprons, hair protection, and food-handling gloves.",
  },
  {
    icon: ThermometerSnowflake,
    title: "Temperature-Controlled Storage",
    description:
      "Fresh poultry, meats, seafood, dairy, and produce are stored in dedicated, temperature-monitored chillers to preserve natural freshness.",
  },
  {
    icon: Droplets,
    title: "RO-Purified Cooking Water",
    description:
      "Multi-stage RO-purified water is used exclusively for cooking, ice preparation, beverage mixing, and washing fresh vegetables and herbs.",
  },
  {
    icon: PackageCheck,
    title: "Food-Grade Tamper-Evident Packaging",
    description:
      "Every online delivery and takeaway order is packed in clean, spill-resistant, food-grade containers sealed at dispatch.",
  },
  {
    icon: CheckCircle2,
    title: "Fresh Spice Grinding & Oil Care",
    description:
      "We prepare fresh spice blends in controlled batches and monitor cooking oils regularly so every dish tastes clean, wholesome, and authentic.",
  },
];

function getHygieneIcon(name: string) {
  switch (name) {
    case "shield":
      return ShieldCheck;
    case "thermometer":
      return ThermometerSnowflake;
    case "droplets":
      return Droplets;
    case "package":
      return PackageCheck;
    case "check":
      return CheckCircle2;
    default:
      return Sparkles;
  }
}

export default async function HygieneStandardsPage() {
  const { standards: dbStandards, pillars: dbPillars } = await getPublishedHygiene();
  const pillars =
    dbPillars.length > 0
      ? dbPillars.map((p) => ({
          badge: p.badge,
          title: p.title,
          brand: p.brand,
          description: p.description,
          points: p.points,
          icon: getHygieneIcon(p.iconName),
        }))
      : [
          {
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
            icon: Sparkles,
          },
          {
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
            icon: Droplets,
          },
        ];

  const standards =
    dbStandards.length > 0
      ? dbStandards.map((s) => ({
          icon: getHygieneIcon(s.iconName),
          title: s.title,
          description: s.description,
        }))
      : STANDARDS;
  return (
    <div>
      <PageHeaderBanner
        eyebrow="Quality, Cleanliness & Food Safety"
        title="Our Hygiene Standards"
        description="Cleanliness, authentic ingredients, and disciplined kitchen safety sit at the heart of every meal prepared and served at Navya Grand."
        breadcrumbs={[{ label: "Hygiene Standards" }]}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Native Responsive Hygiene Standards Section (No Images) */}
        <section className="relative bg-[#FAF6F0] rounded-3xl py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border border-[#E5D5B7] shadow-md">
          <div className="max-w-6xl mx-auto">
            {/* Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-[#7A1C1C] text-[#FDE68A] shadow-sm mb-4">
                <ShieldCheck className="w-4 h-4 text-[#D97706]" />
                OUR HYGIENE STANDARDS
              </span>

              <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#6B141A] tracking-tight">
                Our Commitment to Your Health
              </h2>

              <p className="mt-3 text-base sm:text-lg text-[#5C4D3C]">
                Every dish and utensil at Navya Grand goes through strict international-grade purification and thermal sanitization.
              </p>
            </div>

            {/* 2-Column Standards Grid (No Images) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {pillars.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl p-6 sm:p-8 border border-[#E5D5B7] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4 mb-5">
                        <span className="inline-block px-3 py-1 rounded-md text-xs font-semibold bg-[#FDF3E7] text-[#9A3412] border border-[#F3D9B1]">
                          {item.badge}
                        </span>
                        <div className="w-10 h-10 rounded-full bg-[#7A1C1C]/10 flex items-center justify-center text-[#7A1C1C]">
                          <IconComponent className="w-5 h-5" />
                        </div>
                      </div>

                      <h3 className="text-2xl font-display font-bold text-[#1F2937] mb-3">
                        {item.title}
                      </h3>

                      <p className="text-[#4B5563] leading-relaxed mb-6">
                        {item.description}{" "}
                        <span className="inline-block px-2 py-0.5 text-xs font-extrabold tracking-wide text-white bg-[#7C1D24] rounded">
                          {item.brand}
                        </span>
                        .
                      </p>
                    </div>

                    <ul className="space-y-3 pt-5 border-t border-[#F3ECE1]">
                      {item.points.map((point, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm sm:text-base text-[#374151]"
                        >
                          <CheckCircle2 className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            {/* Bottom Trust Banner */}
            <div className="mt-10 sm:mt-12 rounded-xl bg-[#7A1C1C] px-6 py-5 text-center shadow-sm border border-[#D97706]/40">
              <p className="text-sm sm:text-base md:text-lg font-medium tracking-wide text-[#FDE68A]">
                Your Presence is Our Honor{" "}
                <span className="mx-2 text-[#D97706]">|</span> Your Health &amp;
                Satisfaction, Our Mission
              </p>
            </div>
          </div>
        </section>

        {/* Standards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {standards.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="bg-white rounded-2xl border border-[#5E0B15]/20 p-6 shadow-xs space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-[#5E0B15] text-white flex items-center justify-center shadow-md">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#3D050C]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#664941] leading-relaxed">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>

        {/* Confidence CTA */}
        <div className="bg-white rounded-3xl border border-[#5E0B15]/25 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#3D050C]">
              Ready to Dine or Order with Confidence?
            </h2>
            <p className="text-sm text-[#664941] mt-1">
              Explore our menu for online delivery or reserve a table for your family in Vidyanagar, Guntur.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/order-now"
              className="btn-maroon px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 text-white"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </Link>
            <Link
              href="/book-a-table"
              className="btn-gold px-6 py-2.5 rounded-full text-sm font-bold"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
