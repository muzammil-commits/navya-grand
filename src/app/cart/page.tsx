"use client";

import React from "react";
import Link from "next/link";
import {
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { PageHeaderBanner } from "@/components/PageHeaderBanner";
import { useCart } from "@/context/CartContext";
import { VegBadge } from "@/components/VegBadge";

export default function CartPage() {
  const {
    items,
    itemCount,
    subtotal,
    hydrated,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const estimatedTax = Math.round(subtotal * 0.05 * 100) / 100;
  const qualifiesFreeDelivery = subtotal >= 600;
  const deliveryFee = subtotal === 0 || qualifiesFreeDelivery ? 0 : 40;
  const estimatedTotal = Math.round((subtotal + estimatedTax + deliveryFee) * 100) / 100;

  return (
    <div>
      <PageHeaderBanner
        eyebrow="Review Your Selection"
        title="Shopping Cart"
        description="Adjust portion quantities, review items, and proceed to secure checkout."
        breadcrumbs={[{ label: "Cart" }]}
      />

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-8 sm:py-12">
        {!hydrated ? (
          <div className="bg-white/90 rounded-2xl p-8 text-center text-[#666666]">
            Loading your cart...
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#FF2B0B]/25 p-10 text-center space-y-4 max-w-xl mx-auto shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#FFF8F5] text-[#FF2B0B] border border-[#FF2B0B]/20 flex items-center justify-center">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="font-display text-2xl font-bold text-[#292929]">
              Your shopping cart is empty
            </h2>
            <p className="text-sm text-[#666666]">
              Add delicious Biryanis, Andhra Specials, Tandoori platters, or
              desserts from our menu.
            </p>
            <div className="pt-2 flex flex-wrap justify-center gap-3">
              <Link
                href="/order-now"
                className="btn-primary px-6 py-3 rounded-full text-sm font-semibold text-white"
              >
                Order Online Now
              </Link>
              <Link
                href="/menu"
                className="btn-secondary px-6 py-3 rounded-full text-sm font-semibold"
              >
                Explore Full Menu
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex items-center justify-between pb-2">
                <h2 className="font-display text-xl font-bold text-[#292929]">
                  Cart Items ({itemCount})
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-[#FF2B0B] hover:underline cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.key}
                  className="bg-white rounded-2xl border border-[#FF2B0B]/20 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#FFF8F5]"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <VegBadge vegType={item.vegType} />
                        <h3 className="font-display text-base sm:text-lg font-bold text-[#292929] truncate">
                          {item.name}
                        </h3>
                      </div>
                      {item.variantLabel && (
                        <p className="text-xs text-[#666666] mt-0.5">
                          Portion: {item.variantLabel}
                        </p>
                      )}
                      {item.instructions && (
                        <p className="text-xs text-[#FF2B0B] italic mt-0.5">
                          Note: {item.instructions}
                        </p>
                      )}
                      <p className="text-sm font-semibold text-[#FF2B0B] mt-1">
                        ₹{item.unitPrice} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#FF2B0B]/20">
                    <div className="inline-flex items-center rounded-full border border-[#FF2B0B]/30 bg-[#FFF8F5]">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.key, item.quantity - 1)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#FF2B0B] hover:bg-[#FF2B0B]/10 rounded-l-full cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-3 text-sm font-bold text-[#292929]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() =>
                          updateQuantity(item.key, item.quantity + 1)
                        }
                        className="w-9 h-9 flex items-center justify-center text-[#FF2B0B] hover:bg-[#FF2B0B]/10 rounded-r-full cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="text-right min-w-[70px]">
                      <p className="text-base font-bold text-[#292929]">
                        ₹{item.unitPrice * item.quantity}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="p-2 text-[#666666] hover:text-[#C91D0B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF2B0B] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Continue Shopping</span>
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 bg-white rounded-3xl border border-[#FF2B0B]/25 p-5 sm:p-6 shadow-md space-y-4">
              <h2 className="font-display text-xl font-bold text-[#292929] pb-2 border-b border-[#FF2B0B]/20">
                Order Summary
              </h2>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-[#666666]">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#292929]">
                    ₹{subtotal}
                  </span>
                </div>
                <div className="flex justify-between text-[#666666]">
                  <span>GST (5%)</span>
                  <span className="font-semibold text-[#292929]">
                    ₹{estimatedTax}
                  </span>
                </div>
                <div className="flex justify-between text-[#666666]">
                  <span>Delivery Charge (if Delivery)</span>
                  <span className="font-semibold text-[#292929]">
                    {deliveryFee === 0 ? "Free" : `₹${deliveryFee}`}
                  </span>
                </div>
                {!qualifiesFreeDelivery && (
                  <p className="text-xs text-[#FF2B0B] bg-[#FFF8F5] p-2.5 rounded-xl border border-[#FF2B0B]/20">
                    Add ₹{600 - subtotal} more for free local delivery in Guntur
                    (or ₹0 with Restaurant Takeaway).
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#FF2B0B]/20 flex justify-between items-center">
                <span className="font-display text-lg font-bold text-[#292929]">
                  Estimated Total
                </span>
                <span className="text-xl font-bold text-[#FF2B0B]">
                  ₹{estimatedTotal}
                </span>
              </div>

              <Link
                href="/checkout"
                className="btn-primary w-full py-3 px-6 rounded-full text-sm font-bold flex items-center justify-center gap-2 text-white"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

