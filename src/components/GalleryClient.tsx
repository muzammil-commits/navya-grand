"use client";

import React, { useEffect, useState } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

interface GalleryClientProps {
  initialCategories?: string[];
  initialImages?: GalleryItem[];
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g1",
    title: "Royal Chicken Dum Biryani",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/chicken-biryani.png",
  },
  {
    id: "g2",
    title: "Traditional Mutton Dum Biryani",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/mutton-biryani.png",
  },
  {
    id: "g3",
    title: "Grand Andhra Banana Leaf Thali",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/andhra-thali.png",
  },
  {
    id: "g4",
    title: "Charcoal Tandoori Platter",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/tandoori.png",
  },
  {
    id: "g5",
    title: "Indo-Chinese Wok Specialties",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/chinese.png",
  },
  {
    id: "g6",
    title: "Coastal Andhra Seafood",
    category: "Food & Biryani",
    imageUrl: "/images/dishes/seafood.png",
  },
  {
    id: "g7",
    title: "Navya Grand Exterior – Vidyanagar Main Road",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-exterior.jpg",
  },
  {
    id: "g8",
    title: "Royal Fine Dine-in & Banquet Entrance",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-entrance.jpg",
  },
  {
    id: "g9",
    title: "Main Family Fine Dining Hall",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/restaurant-interior.jpg",
  },
  {
    id: "g10",
    title: "Family Booth Seating & Jaali Partitions",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/fine-dining.jpg",
  },
  {
    id: "g11",
    title: "Warm Ambient Evening Dining Booths",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/dining-booths-warm.jpg",
  },
  {
    id: "g12",
    title: "Private Family Dining Booth",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/private-dining.jpg",
  },
  {
    id: "g13",
    title: "Navya Grand Table Setting & Menu",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-table-menu.jpg",
  },
  {
    id: "g14",
    title: "Navya Grand Grand Banquet Hall",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/banquet-hall.jpg",
  },
  {
    id: "g15",
    title: "Wedding & Reception Stage Arrangements",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/wedding-arrangements.jpg",
  },
  {
    id: "g16",
    title: "Banquet Hall Wide Seating Layout",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/banquet-seating-wide.jpg",
  },
  {
    id: "g17",
    title: "Banquet Buffet & Chafing Setup",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/banquet-buffet.jpg",
  },
  {
    id: "g18",
    title: "Mini Banquet & Conference Hall",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/mini-banquet-hall.jpg",
  },
  {
    id: "g19",
    title: "Mini Hall Buffet & Seating",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/mini-hall-buffet.jpg",
  },
  {
    id: "g20",
    title: "Mini Hall Stage Setup",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/mini-hall-stage.jpg",
  },
  {
    id: "g21",
    title: "Navya Grand Branded Tableware",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/navya-napkins.jpg",
  },
  {
    id: "g22",
    title: "Official Kitchen Hygiene & Safety Standards",
    category: "Hygiene & Prep",
    imageUrl: "/images/hygiene/hygiene-standards.png",
  },
  {
    id: "g23",
    title: "Fresh Culinary Preparation & Hygiene",
    category: "Hygiene & Prep",
    imageUrl: "/images/hygiene/food-preparation.png",
  },
  {
    id: "g24",
    title: "Sanitized Kitchen Serving Crockery",
    category: "Hygiene & Prep",
    imageUrl: "/images/hygiene/kitchen-crockery.jpg",
  },
  {
    id: "g25",
    title: "Navya Grand Building Front – Bolla's Mansion",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-building-front.jpg",
  },
  {
    id: "g26",
    title: "Traditional Floral & Banana Leaf Welcome Arch",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-floral-entrance.jpg",
  },
  {
    id: "g27",
    title: "Bright Family AC Dining Hall",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/dining-bright-hall.jpg",
  },
  {
    id: "g28",
    title: "Guests Enjoying Family Dining",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/dining-guests-live.jpg",
  },
  {
    id: "g29",
    title: "Table Setting with Fresh Flowers",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/table-floral-setting.jpg",
  },
  {
    id: "g30",
    title: "Navya Grand Branded Menu Folders",
    category: "Restaurant Dining",
    imageUrl: "/images/spaces/navya-menu-folders.jpg",
  },
  {
    id: "g31",
    title: "Banquet Hall Round-Table Dining Setup",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/banquet-round-tables.jpg",
  },
  {
    id: "g32",
    title: "Birthday & Celebration Stage Decor",
    category: "Banquet & Events",
    imageUrl: "/images/spaces/banquet-birthday-stage.jpg",
  },
];

const CATEGORIES = [
  "All",
  "Food & Biryani",
  "Restaurant Dining",
  "Banquet & Events",
  "Hygiene & Prep",
] as const;

export function GalleryClient({
  initialCategories,
  initialImages,
}: GalleryClientProps = {}) {
  const galleryItems =
    initialImages && initialImages.length > 0 ? initialImages : GALLERY_ITEMS;
  const categories =
    initialCategories && initialCategories.length > 0
      ? ["All", ...initialCategories]
      : [...CATEGORIES];

  const [selectedCat, setSelectedCat] = useState<string>("All");
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const visibleItems =
    selectedCat === "All"
      ? galleryItems
      : galleryItems.filter((i) => i.category === selectedCat);

  useEffect(() => {
    if (lightboxIdx === null) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      else if (e.key === "ArrowRight")
        setLightboxIdx((i) => (i === null ? 0 : (i + 1) % visibleItems.length));
      else if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null ? 0 : (i - 1 + visibleItems.length) % visibleItems.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, visibleItems.length]);

  const activeItem =
    lightboxIdx !== null ? visibleItems[lightboxIdx] || null : null;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCat(cat);
              setLightboxIdx(null);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              selectedCat === cat
                ? "bg-[#5E0B15] text-white border-[#5E0B15] shadow-sm"
                : "bg-white text-[#3D050C] border-[#5E0B15]/25 hover:bg-[#FDF7EC]"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {visibleItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLightboxIdx(idx)}
            className="group relative rounded-2xl overflow-hidden border border-[#5E0B15]/20 bg-white shadow-sm hover:shadow-xl transition-all text-left cursor-pointer"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-[#FDF7EC]">
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <div className="p-3.5 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-[#5E0B15]">
                  {item.category}
                </p>
                <h3 className="font-display text-base font-bold text-[#3D050C]">
                  {item.title}
                </h3>
              </div>
              <span className="w-8 h-8 rounded-full bg-[#FDF7EC] text-[#5E0B15] border border-[#5E0B15]/20 flex items-center justify-center shrink-0">
                <ZoomIn className="w-4 h-4" />
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Gallery Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
        >
          <div
            className="fixed inset-0 bg-black/85 backdrop-blur-xs"
            onClick={() => setLightboxIdx(null)}
          />
          <div className="relative z-10 w-full max-w-4xl bg-[#1f1f1f] rounded-3xl border border-[#5E0B15]/40 overflow-hidden shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close lightbox"
              className="absolute top-3 right-3 z-20 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-black flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative aspect-[16/10] max-h-[75dvh] w-full bg-black flex items-center justify-center">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="w-full h-full object-contain"
              />
              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIdx(
                        (lightboxIdx - 1 + visibleItems.length) %
                          visibleItems.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-[#5E0B15] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx + 1) % visibleItems.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white hover:bg-[#5E0B15] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#4B0710] text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-white/80">{activeItem.category}</p>
                <p className="font-display text-lg font-bold">
                  {activeItem.title}
                </p>
              </div>
              <span className="text-xs text-white/80">
                {lightboxIdx + 1} / {visibleItems.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
