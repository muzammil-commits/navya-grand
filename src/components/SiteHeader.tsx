"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Phone,
  Mail,
  ShoppingBag,
  UtensilsCrossed,
  MapPin,
  PackageSearch,
} from "lucide-react";
import { NavyaLogo } from "./NavyaLogo";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import type { ContactInfo } from "@/lib/types";

// Social Media Icons SVG matching reference design
function FacebookIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function InstagramIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function YouTubeIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Hygiene Standards", href: "/hygiene-standards" },
  { label: "Banquet Hall", href: "/banquet-hall" },
  { label: "Menu", href: "/menu" },
  { label: "Book a Table", href: "/book-a-table" },
  { label: "Gallery", href: "/gallery" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader({ contact }: { contact: ContactInfo }) {
  const pathname = usePathname();
  const { itemCount, hydrated } = useCart();
  const { openCart } = useUI();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const closeDrawer = useCallback(() => {
    document.body.style.overflow = "";
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    closeDrawer();
  }, [pathname, closeDrawer]);

  useEffect(() => {
    if (!drawerOpen) {
      document.body.style.overflow = "";
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <header className="sticky top-0 z-40 w-full shadow-lg">
      {/* Top Info Bar – Deep Dark Red with Social Icons & Contact */}
      <div className="bg-[#C91D0B] text-white text-[11px] sm:text-xs border-b border-white/15">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-2">
          {/* Contact Details */}
          <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 min-w-0">
            <a
              href={`tel:${contact.primaryPhone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1 hover:text-[#FFF8F5] transition-colors whitespace-nowrap font-medium"
            >
              <Phone className="w-3 h-3 text-white/90 shrink-0" />
              <span>{contact.primaryPhone}</span>
            </a>
            <span className="hidden md:inline text-white/40">|</span>
            <a
              href={`tel:${contact.landline.replace(/\s+/g, "")}`}
              className="hidden md:inline-flex items-center gap-1 hover:text-[#FFF8F5] transition-colors whitespace-nowrap font-medium"
            >
              <span>{contact.landline}</span>
            </a>
            <span className="hidden sm:inline text-white/40">|</span>
            <a
              href={`mailto:${contact.email}`}
              className="hidden sm:inline-flex items-center gap-1 hover:text-[#FFF8F5] transition-colors truncate font-medium"
            >
              <Mail className="w-3 h-3 text-white/90 shrink-0" />
              <span className="truncate">{contact.email}</span>
            </a>
          </div>

          {/* Social Icons & Track Order */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Social Media Icons */}
            <div className="hidden sm:flex items-center gap-2 pr-2 border-r border-white/20">
              <a
                href="https://www.facebook.com/NavyaGrandGuntur/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-5 h-5 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:scale-110 transition-transform"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.instagram.com/navyagrand/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-5 h-5 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:scale-110 transition-transform"
              >
                <InstagramIcon className="w-3.5 h-3.5" />
              </a>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-5 h-5 rounded-full flex items-center justify-center text-white/90 hover:text-white hover:scale-110 transition-transform"
              >
                <YouTubeIcon className="w-3.5 h-3.5" />
              </a>
            </div>

            <Link
              href="/order-tracking"
              prefetch={true}
              className="inline-flex items-center gap-1 text-white hover:underline transition-colors font-medium whitespace-nowrap"
            >
              <PackageSearch className="w-3.5 h-3.5" />
              <span>Track Order</span>
            </Link>

            <a
              href={contact.mapDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors"
            >
              <MapPin className="w-3 h-3 text-white/90" />
              <span>Vidyanagar, Guntur</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar – Primary Orange-Red (#FF2B0B) with White Text */}
      <div className="bg-[#FF2B0B] text-white border-b border-[#C91D0B]/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-15 sm:h-[72px] flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Logo Area */}
          <Link
            href="/"
            prefetch={true}
            className="shrink-0 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-lg"
            aria-label="Navya Grand Home"
          >
            <NavyaLogo variant="light" compact />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main navigation"
            className="hidden xl:flex items-center gap-1"
          >
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`px-3 py-2 rounded-lg text-[14px] font-semibold transition-all whitespace-nowrap ${
                    active
                      ? "text-white bg-[#C91D0B] shadow-inner border-b-2 border-white"
                      : "text-white/95 hover:text-white hover:bg-[#C91D0B]/80"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Actions: Cart, Order Now & Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping cart with ${itemCount} items`}
              className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white text-[#FF2B0B] hover:bg-[#FFF8F5] shadow-md transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-[#FF2B0B]" />
              {hydrated && itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-4.5 px-1 rounded-full bg-[#C91D0B] text-white text-[10px] font-bold flex items-center justify-center border border-white shadow-xs">
                  {itemCount}
                </span>
              )}
            </button>

            {/* Order Now Button (White with Orange-Red Text) */}
            <Link
              href="/order-now"
              prefetch={true}
              className="btn-secondary inline-flex items-center gap-1 px-3 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-md transition-all active:scale-95 whitespace-nowrap cursor-pointer"
            >
              <UtensilsCrossed className="hidden min-[360px]:inline w-3.5 h-3.5 text-[#FF2B0B] shrink-0" />
              <span>Order Now</span>
            </Link>

            {/* Mobile Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="xl:hidden inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-white/40 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Slide-in Navigation Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 xl:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={closeDrawer}
          />
          <aside className="fixed top-0 right-0 bottom-0 w-[min(86vw,340px)] bg-[#FFF8F5] border-l-2 border-[#FF2B0B] shadow-2xl flex flex-col">
            {/* Drawer Header – Orange-Red (#FF2B0B) */}
            <div className="px-4 py-3.5 bg-[#FF2B0B] text-white flex items-center justify-between border-b border-[#C91D0B]">
              <NavyaLogo variant="light" compact />
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-full flex items-center justify-center bg-white/20 text-white hover:bg-white/30 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Links */}
            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={true}
                    onClick={closeDrawer}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-[#FF2B0B] text-white shadow-sm"
                        : "text-[#292929] hover:bg-[#FFEFEA] hover:text-[#FF2B0B]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </Link>
                );
              })}

              <div className="my-3 ornate-line" />

              <Link
                href="/order-now"
                prefetch={true}
                onClick={closeDrawer}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-bold bg-[#FF2B0B] text-white shadow-sm hover:bg-[#C91D0B] transition-colors cursor-pointer"
              >
                <span>Order Food Online</span>
                <UtensilsCrossed className="w-4 h-4 text-white" />
              </Link>
              <Link
                href="/cart"
                prefetch={true}
                onClick={closeDrawer}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold text-[#292929] hover:bg-[#FFEFEA] hover:text-[#FF2B0B] cursor-pointer"
              >
                <span>View Cart ({itemCount})</span>
                <ShoppingBag className="w-4 h-4 text-[#FF2B0B]" />
              </Link>
              <Link
                href="/order-tracking"
                prefetch={true}
                onClick={closeDrawer}
                className="flex items-center justify-between px-4 py-3 rounded-xl text-[15px] font-semibold text-[#292929] hover:bg-[#FFEFEA] hover:text-[#FF2B0B] cursor-pointer"
              >
                <span>Track Your Order</span>
                <PackageSearch className="w-4 h-4 text-[#FF2B0B]" />
              </Link>

              {/* Mobile Social Links */}
              <div className="pt-4 flex items-center justify-center gap-4 text-[#FF2B0B]">
                <a
                  href="https://www.facebook.com/NavyaGrandGuntur/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FFEFEA] flex items-center justify-center hover:bg-[#FF2B0B] hover:text-white transition-colors"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://www.instagram.com/navyagrand/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FFEFEA] flex items-center justify-center hover:bg-[#FF2B0B] hover:text-white transition-colors"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
                <a
                  href="https://www.youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-full bg-[#FFEFEA] flex items-center justify-center hover:bg-[#FF2B0B] hover:text-white transition-colors"
                >
                  <YouTubeIcon className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Drawer Footer – Dark Red */}
            <div className="p-4 bg-[#C91D0B] text-white text-xs space-y-2 border-t border-white/20">
              <p className="font-semibold text-white">
                {contact.addressLine1}, {contact.addressLine2}
              </p>
              <p className="text-white/80">
                {contact.city} – {contact.pincode}
              </p>
              <div className="flex flex-wrap gap-3 pt-1 text-white">
                <a
                  href={`tel:${contact.primaryPhone.replace(/\s+/g, "")}`}
                  className="underline hover:text-[#FFEFEA]"
                >
                  {contact.primaryPhone}
                </a>
                <span>•</span>
                <a
                  href={`tel:${contact.landline.replace(/\s+/g, "")}`}
                  className="underline hover:text-[#FFEFEA]"
                >
                  {contact.landline}
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
