"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  ShoppingBag,
  ArrowRight,
  UtensilsCrossed,
  BookOpen,
  LayoutGrid,
  FileText,
} from "lucide-react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { useCart } from "@/context/CartContext";

interface MenuCatalogClientProps {
  categories: Category[];
  products: Product[];
  orderMode?: boolean;
}

const PRINTED_MENU_SHEETS = [
  { id: 1, title: "Starters & Soups", image: "/images/menu/sheet-1.jpg" },
  { id: 2, title: "Main Courses & Curries", image: "/images/menu/sheet-2.jpg" },
  { id: 3, title: "Signature Dum Biryanis", image: "/images/menu/sheet-3.jpg" },
  { id: 4, title: "Tandoori & Indian Breads", image: "/images/menu/sheet-4.jpg" },
  { id: 5, title: "Chinese & Desserts", image: "/images/menu/sheet-5.jpg" },
];

export function MenuCatalogClient({
  categories,
  products,
  orderMode = false,
}: MenuCatalogClientProps) {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";

  const [viewMode, setViewMode] = useState<"catalog" | "printed-sheets">("catalog");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [vegFilter, setVegFilter] = useState<"all" | "veg" | "non-veg">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "default" | "price-asc" | "price-desc" | "name-asc"
  >("default");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [lightboxSheet, setLightboxSheet] = useState<string | null>(null);

  const { itemCount, subtotal, hydrated } = useCart();

  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    // Instant scroll to the products section
    if (typeof window !== "undefined") {
      const el = document.getElementById("catalog-products");
      if (el) {
        const topOffset = el.getBoundingClientRect().top + window.pageYOffset - 120;
        window.scrollTo({ top: topOffset, behavior: "smooth" });
      }
    }
  };

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    return products
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 5);
  }, [products, searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (selectedCategory !== "all" && p.categorySlug !== selectedCategory) {
        return false;
      }
      if (vegFilter !== "all" && p.vegType !== vegFilter) {
        return false;
      }
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sortBy === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }

    return list;
  }, [products, selectedCategory, vegFilter, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    vegFilter !== "all" ||
    searchQuery.trim() !== "" ||
    sortBy !== "default";

  const clearFilters = () => {
    setSelectedCategory("all");
    setVegFilter("all");
    setSearchQuery("");
    setSortBy("default");
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 pb-24 sm:pb-12">
      {/* View Mode Toggle: Interactive Catalog vs Printed Menu Cards */}
      <div className="flex items-center justify-center gap-3 mb-8">
        <button
          type="button"
          onClick={() => setViewMode("catalog")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            viewMode === "catalog"
              ? "bg-[#5E0B15] text-[#ECC572] shadow-md border-2 border-[#D4A143]"
              : "bg-white/90 text-[#3D050C] border border-[#D4A143]/40 hover:bg-[#FDF7EC]"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Online Ordering Menu ({products.length} Items)</span>
        </button>

        <button
          type="button"
          onClick={() => setViewMode("printed-sheets")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            viewMode === "printed-sheets"
              ? "bg-[#5E0B15] text-[#ECC572] shadow-md border-2 border-[#D4A143]"
              : "bg-white/90 text-[#3D050C] border border-[#D4A143]/40 hover:bg-[#FDF7EC]"
          }`}
        >
          <BookOpen className="w-4 h-4 text-[#D4A143]" />
          <span>Restaurant Printed Menu Cards</span>
        </button>
      </div>

      {viewMode === "printed-sheets" ? (
        /* Printed Menu Sheets Display (from original takeaway-menu.php) */
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs uppercase font-bold tracking-widest text-[#8B1524]">
              Authentic Restaurant Takeaway Menu
            </span>
            <h2 className="heading-section font-display font-bold text-[#3D050C]">
              Original Navya Grand Menu Cards
            </h2>
            <p className="text-sm text-[#664941]">
              Browse the actual printed cards served at Navya Grand in Vidyanagar, Guntur. Click any card to zoom.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PRINTED_MENU_SHEETS.map((sheet) => (
              <div
                key={sheet.id}
                onClick={() => setLightboxSheet(sheet.image)}
                className="bg-white rounded-3xl border-2 border-[#D4A143]/50 overflow-hidden shadow-md hover:shadow-xl transition-all cursor-pointer group flex flex-col"
              >
                <div className="relative aspect-[3/4] overflow-hidden bg-black/5">
                  <img
                    src={sheet.image}
                    alt={sheet.title}
                    className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 rounded-full bg-[#5E0B15] text-[#ECC572] text-xs font-bold shadow-lg">
                      Click to View Full Resolution
                    </span>
                  </div>
                </div>
                <div className="p-4 border-t border-[#D4A143]/30 flex items-center justify-between">
                  <h3 className="font-display font-bold text-[#3D050C]">
                    {sheet.title}
                  </h3>
                  <span className="text-xs font-semibold text-[#8B1524] inline-flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Card</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Lightbox for Printed Menu Cards */}
          {lightboxSheet && (
            <div
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setLightboxSheet(null)}
            >
              <div
                className="relative max-w-4xl max-h-[92vh] bg-white rounded-2xl overflow-hidden shadow-2xl p-2"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setLightboxSheet(null)}
                  className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                >
                  ✕
                </button>
                <img
                  src={lightboxSheet}
                  alt="Full Resolution Menu Card"
                  className="w-full h-auto max-h-[88vh] object-contain rounded-xl"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Interactive Catalog View with Fast Filtering */
        <div className="space-y-6">
          {/* Search + Filter Controls */}
          <div className="bg-white/95 rounded-3xl border border-[#D4A143]/40 p-4 sm:p-6 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-center">
              {/* Search input with debounced suggestions */}
              <div className="md:col-span-6 relative">
                <Search className="w-4 h-4 text-[#8B1524] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Search biryani, starters, curries, tandoori..."
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-base sm:text-sm text-[#2B1410] placeholder-[#664941]/60 focus:outline-none focus:ring-2 focus:ring-[#6B0F1A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search query"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#664941] hover:text-[#2B1410] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white rounded-xl border border-[#D4A143]/50 shadow-xl overflow-hidden">
                    {suggestions.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onMouseDown={() => {
                          setSearchQuery(s.name);
                          setShowSuggestions(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[#FDF7EC] flex items-center justify-between gap-2 text-sm cursor-pointer border-b last:border-b-0 border-[#D4A143]/15"
                      >
                        <span className="font-medium text-[#3D050C] truncate">
                          {s.name}
                        </span>
                        <span className="text-xs font-bold text-[#E52B00] shrink-0">
                          ₹{s.price}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Veg / Non-Veg Toggle */}
              <div className="md:col-span-3 flex items-center gap-1.5 bg-[#FDF7EC] p-1 rounded-xl border border-[#D4A143]/40">
                {(
                  [
                    { key: "all", label: "All" },
                    { key: "veg", label: "Veg" },
                    { key: "non-veg", label: "Non-Veg" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setVegFilter(opt.key)}
                    className={`flex-1 py-2 px-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      vegFilter === opt.key
                        ? "bg-[#5E0B15] text-[#ECC572] shadow-xs"
                        : "text-[#3D050C] hover:bg-white/80"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Sort Select */}
              <div className="md:col-span-3 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#8B1524] shrink-0" />
                <select
                  aria-label="Sort menu items"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as typeof sortBy)
                  }
                  className="w-full py-2.5 px-3 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/45 text-base sm:text-sm text-[#2B1410] focus:outline-none focus:ring-2 focus:ring-[#6B0F1A]"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="name-asc">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Fast Category Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => handleCategoryChange("all")}
                className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  selectedCategory === "all"
                    ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15] shadow-xs"
                    : "bg-[#FDF7EC] text-[#3D050C] border-[#D4A143]/45 hover:bg-[#F6EAD4]"
                }`}
              >
                All Categories ({products.length})
              </button>
              {categories.map((cat) => {
                const active = selectedCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#5E0B15] text-[#ECC572] border-[#5E0B15] shadow-xs"
                        : "bg-[#FDF7EC] text-[#3D050C] border-[#D4A143]/45 hover:bg-[#F6EAD4]"
                    }`}
                  >
                    {cat.name}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-xs text-[#664941]">
              <span>
                Showing <strong>{filteredProducts.length}</strong>{" "}
                {filteredProducts.length === 1 ? "dish" : "dishes"}
                {orderMode ? " available for online ordering" : ""}
              </span>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[#8B1524] font-semibold hover:underline cursor-pointer"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>

          {/* Product Grid */}
          <div id="catalog-products" className="scroll-mt-28">
            {filteredProducts.length === 0 ? (
              <div className="bg-white/95 rounded-3xl border border-[#D4A143]/40 p-10 text-center space-y-3">
                <UtensilsCrossed className="w-12 h-12 text-[#8B1524] mx-auto opacity-75" />
                <h3 className="font-display text-2xl font-bold text-[#3D050C]">
                  No dishes match your filters
                </h3>
                <p className="text-sm text-[#664941] max-w-md mx-auto">
                  Try clearing your search or switching category / veg filters to
                  explore our full Navya Grand menu.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="btn-maroon px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 min-[375px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5">
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sticky Order Summary Bar when Cart has items */}
      {hydrated && itemCount > 0 && (
        <div className="fixed bottom-3 left-3 right-16 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto sm:w-full sm:max-w-lg z-30">
          <div className="bg-[#4B0710] text-white rounded-2xl border border-[#D4A143] shadow-2xl px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#E52B00] text-white font-bold text-xs flex items-center justify-center">
                {itemCount}
              </span>
              <div className="text-xs">
                <p className="font-medium text-[#F8EEDB]">
                  {itemCount} {itemCount === 1 ? "item" : "items"} added
                </p>
                <p className="font-bold text-[#ECC572] text-sm">
                  Subtotal: ₹{subtotal}
                </p>
              </div>
            </div>

            <Link
              href="/checkout"
              className="btn-gold px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1 shadow-sm"
            >
              <span>Checkout</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
