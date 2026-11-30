import React from "react";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Navigation,
  Clock,
} from "lucide-react";
import { NavyaLogo } from "./NavyaLogo";
import type { ContactInfo } from "@/lib/types";

function FacebookIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function YouTubeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

export function SiteFooter({ contact }: { contact: ContactInfo }) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-12 text-white">
      {/* Top Wave Transition in Primary Orange-Red (#FF2B0B) */}
      <div className="w-full overflow-hidden leading-none -mb-px">
        <svg
          viewBox="0 0 1440 60"
          className="w-full h-8 sm:h-12 md:h-14 block"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,32 C360,65 1080,0 1440,35 L1440,60 L0,60 Z"
            fill="#FF2B0B"
          />
        </svg>
      </div>

      {/* Main Footer Container – Primary Orange-Red */}
      <div className="bg-[#FF2B0B] pt-8 pb-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-6">
            {/* Brand & Tagline */}
            <div className="lg:col-span-3 space-y-4">
              <Link href="/" className="inline-block">
                <NavyaLogo variant="light" />
              </Link>
              <p className="text-sm text-white/95 leading-relaxed">
                Good Food • Great Ambience • Lasting Memories.
              </p>
              <p className="text-xs text-white/90 inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 shrink-0 text-white" />
                <span>{contact.openingHours}</span>
              </p>

              {/* Social Media Icons */}
              <div className="pt-2 flex items-center gap-3">
                <a
                  href="https://www.facebook.com/NavyaGrandGuntur/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] flex items-center justify-center transition-all hover:scale-105"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/navyagrand/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] flex items-center justify-center transition-all hover:scale-105"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="YouTube"
                  className="w-8 h-8 rounded-full bg-white/20 hover:bg-white text-white hover:text-[#FF2B0B] flex items-center justify-center transition-all hover:scale-105"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Quick Links
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { label: "Home", href: "/" },
                  { label: "About Us", href: "/about" },
                  { label: "Hygiene Standards", href: "/hygiene-standards" },
                  { label: "Menu", href: "/menu" },
                  { label: "Gallery", href: "/gallery" },
                  { label: "Contact Us", href: "/contact" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/90 hover:text-white hover:underline transition-colors font-medium"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Our Services */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Our Services
              </h3>
              <ul className="space-y-2 text-sm">
                {[
                  { label: "Fine Dining", href: "/book-a-table" },
                  { label: "Banquet Hall", href: "/banquet-hall" },
                  { label: "Order Online", href: "/order-now" },
                  { label: "Shopping Cart", href: "/cart" },
                  { label: "Track Order", href: "/order-tracking" },
                  { label: "Admin Portal", href: "/admin" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/90 hover:text-white hover:underline transition-colors font-medium"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Us */}
            <div className="lg:col-span-3 space-y-3">
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Contact Us
              </h3>
              <div className="space-y-2.5 text-sm text-white/95">
                <p className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
                  <span>
                    {contact.addressLine1},<br />
                    {contact.addressLine2},<br />
                    {contact.city} – {contact.pincode}
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-white shrink-0" />
                  <span>
                    <a
                      href={`tel:${contact.primaryPhone.replace(/\s+/g, "")}`}
                      className="hover:underline font-semibold"
                    >
                      {contact.primaryPhone}
                    </a>
                    {" | "}
                    <a
                      href={`tel:${contact.landline.replace(/\s+/g, "")}`}
                      className="hover:underline font-semibold"
                    >
                      {contact.landline}
                    </a>
                  </span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-white shrink-0" />
                  <a
                    href={`mailto:${contact.email}`}
                    className="hover:underline break-all font-semibold"
                  >
                    {contact.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Get In Touch CTAs */}
            <div className="lg:col-span-2 space-y-3">
              <h3 className="font-display text-lg font-bold text-white mb-3">
                Get In Touch
              </h3>
              <div className="flex flex-col gap-2.5">
                <a
                  href={`https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(
                    "Hello Navya Grand, I would like to enquire about dining / ordering."
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold shadow-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={contact.mapDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-bold transition-all shadow-md"
                >
                  <Navigation className="w-4 h-4 shrink-0 text-[#FF2B0B]" />
                  <span>Find Us on Map</span>
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar – Dark Red (#C91D0B) */}
          <div className="mt-8 pt-5 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/90 text-center sm:text-left">
            <p>© {year} Navya Grand, Guntur. All Rights Reserved.</p>
            <p className="text-white/80">Multi-Cuisine Restaurant, Fine Dining &amp; Banquet Hall</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
