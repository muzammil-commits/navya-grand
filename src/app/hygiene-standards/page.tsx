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

export default function HygieneStandardsPage() {
  return (
    <div>
      <PageHeaderBanner
        eyebrow="Quality, Cleanliness & Food Safety"
        title="Our Hygiene Standards"
        description="Cleanliness, authentic ingredients, and disciplined kitchen safety sit at the heart of every meal prepared and served at Navya Grand."
        breadcrumbs={[{ label: "Hygiene Standards" }]}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* Exact Hygiene Standards Official Image Showcase as Requested */}
        <section className="bg-white rounded-3xl border border-[#FF2B0B]/25 p-4 sm:p-8 shadow-xl">
          <div className="text-center max-w-2xl mx-auto mb-6 space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF2B0B]/10 text-[#FF2B0B] text-xs font-bold border border-[#FF2B0B]/20">
              <Award className="w-4 h-4 text-[#FF2B0B]" />
              <span>Official Hygiene &amp; Safety Protocol</span>
            </div>
            <h2 className="heading-section font-display font-bold text-[#292929]">
              Kitchen Hygiene &amp; Sanitization Standards
            </h2>
            <p className="text-sm text-[#666666]">
              Our certified standards and safety guidelines maintained across all food preparation, storage, and dining areas.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center max-w-5xl mx-auto">
            <div className="lg:col-span-7 relative rounded-2xl overflow-hidden border border-[#FF2B0B]/20 shadow-lg bg-neutral-50">
              <img
                src="/images/hygiene/hygiene-standards.png"
                alt="Navya Grand Official Hygiene Standards"
                className="w-full h-auto object-contain max-h-[850px] mx-auto"
              />
            </div>
            <div className="lg:col-span-5 space-y-3">
              <div className="rounded-2xl overflow-hidden border border-[#FF2B0B]/20 shadow-md bg-neutral-50 aspect-[4/3]">
                <img
                  src="/images/hygiene/kitchen-crockery.jpg"
                  alt="Sanitized Biryani Handis and Serving Crockery at Navya Grand"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-[#666666] text-center font-medium">
                Sanitized serving crockery, handi pots &amp; stainless-steel kitchenware ready for every service.
              </p>
            </div>
          </div>
        </section>

        {/* Standards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {STANDARDS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="bg-white rounded-2xl border border-[#FF2B0B]/20 p-6 shadow-xs space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-[#FF2B0B] text-white flex items-center justify-center shadow-md">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-xl font-bold text-[#292929]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#666666] leading-relaxed">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>

        {/* Confidence CTA */}
        <div className="bg-white rounded-3xl border border-[#FF2B0B]/25 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#292929]">
              Ready to Dine or Order with Confidence?
            </h2>
            <p className="text-sm text-[#666666] mt-1">
              Explore our menu for online delivery or reserve a table for your family in Vidyanagar, Guntur.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/order-now"
              className="btn-primary px-6 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 text-white"
            >
              <span>Order Now</span>
              <ArrowRight className="w-4 h-4 text-white" />
            </Link>
            <Link
              href="/book-a-table"
              className="btn-secondary px-6 py-2.5 rounded-full text-sm font-bold"
            >
              Book a Table
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
