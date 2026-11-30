"use client";

import React from "react";
import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useUI } from "@/context/UIContext";
import { VegBadge } from "./VegBadge";

export function CartDrawer() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();
  const { isCartOpen, closeCart } = useUI();

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart Drawer"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={closeCart}
      />
      <aside className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-[#FFF8F5] border-l-2 border-[#FF2B0B] shadow-2xl flex flex-col">
        {/* Header – Primary Orange-Red */}
        <div className="px-5 py-4 bg-[#FF2B0B] text-white flex items-center justify-between border-b border-[#C91D0B]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-white" />
            <div>
              <h2 className="font-display text-xl font-bold text-white leading-none">
                Your Order Cart
              </h2>
              <p className="text-xs text-white/90 mt-0.5">
                {itemCount} {itemCount === 1 ? "item" : "items"} selected
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-full bg-white/20 text-white hover:bg-white/30 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-[#FFEFEA] border border-[#FF2B0B]/30 flex items-center justify-center text-[#FF2B0B] mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#292929]">
                Your cart is empty
              </h3>
              <p className="text-sm text-[#666666] mt-1 max-w-xs">
                Explore our signature Andhra Biryanis, Tandoori platters, and
                South Indian classics to start ordering.
              </p>
              <Link
                href="/menu"
                prefetch={true}
                onClick={closeCart}
                className="btn-primary mt-5 px-6 py-2.5 rounded-full text-sm font-bold shadow-md"
              >
                Browse Menu
              </Link>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.key}
                  className="bg-white rounded-xl border border-[#FF2B0B]/20 p-3 flex gap-3 shadow-xs"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover shrink-0 bg-[#FFEFEA]"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <VegBadge vegType={item.vegType} />
                        <h4 className="font-bold text-sm text-[#292929] truncate">
                          {item.name}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#666666] hover:text-[#C91D0B] p-1 cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {item.variantLabel && (
                      <p className="text-xs text-[#666666] mt-0.5">
                        Portion: {item.variantLabel}
                      </p>
                    )}
                    {item.instructions && (
                      <p className="text-[11px] text-[#FF2B0B] italic mt-0.5 truncate">
                        Note: {item.instructions}
                      </p>
                    )}

                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#FF2B0B]/30 bg-[#FFF8F5]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity - 1)
                          }
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#FF2B0B] hover:bg-[#FFEFEA] rounded-l-full cursor-pointer transition-colors"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#292929]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.key, item.quantity + 1)
                          }
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-[#FF2B0B] hover:bg-[#FFEFEA] rounded-r-full cursor-pointer transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#FF2B0B]">
                        ₹{item.unitPrice * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-[#FF2B0B] hover:text-[#C91D0B] hover:underline cursor-pointer"
                >
                  Clear Cart
                </button>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="p-4 bg-white border-t border-[#FF2B0B]/20 space-y-3">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-[#666666]">
                <span>Items Subtotal</span>
                <span className="font-bold text-[#292929]">₹{subtotal}</span>
              </div>
              <p className="text-[11px] text-[#666666]">
                Taxes &amp; delivery charges (free above ₹600) calculated at
                checkout.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                prefetch={true}
                onClick={closeCart}
                className="btn-secondary px-4 py-2.5 rounded-full text-sm font-bold text-center shadow-xs"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                prefetch={true}
                onClick={closeCart}
                className="btn-primary px-4 py-2.5 rounded-full text-sm font-bold flex items-center justify-center gap-1.5 shadow-md"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
