"use client";

import React, { useState } from "react";
import { Mail, Phone, Trash2, CheckCircle2, Archive } from "lucide-react";
import type {
  BanquetEnquiry,
  Order,
  OrderStatus,
  PaymentStatus,
  TableReservation,
} from "@/lib/types";

interface ContactMessageItem {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  subject: string;
  message: string;
  status: string;
  isRead: boolean;
  isArchived: boolean;
  replyNote: string | null;
  createdAt: string;
}

interface Props {
  mode: "orders" | "bookings" | "messages";
  orders: Order[];
  reservations: TableReservation[];
  enquiries: BanquetEnquiry[];
  messages: ContactMessageItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminOperationsPanel({
  mode,
  orders,
  reservations,
  enquiries,
  messages,
  onRefresh,
  onNotify,
}: Props) {
  const [search, setSearch] = useState("");

  const updateOrderStatus = async (orderId: number, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    if (res.ok) {
      onNotify(`Order status updated to "${orderStatus}".`);
      await onRefresh();
    }
  };

  const updatePaymentStatus = async (orderId: number, paymentStatus: PaymentStatus) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentStatus }),
    });
    if (res.ok) {
      onNotify(`Payment status updated to "${paymentStatus}".`);
      await onRefresh();
    }
  };

  const updateReservation = async (id: number, status: string) => {
    const res = await fetch("/api/admin/reservations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      onNotify(`Reservation updated to ${status}.`);
      await onRefresh();
    }
  };

  const updateEnquiry = async (id: number, status: string) => {
    const res = await fetch("/api/admin/banquet-enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      onNotify(`Banquet enquiry updated to ${status}.`);
      await onRefresh();
    }
  };

  const deleteEnquiry = async (id: number) => {
    if (!confirm("Delete this banquet enquiry?")) return;
    const res = await fetch(`/api/admin/banquet-enquiries?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onNotify("Banquet enquiry deleted.");
      await onRefresh();
    }
  };

  const updateMessage = async (id: number, payload: Record<string, unknown>) => {
    const res = await fetch("/api/admin/contact-messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...payload }),
    });
    if (res.ok) {
      onNotify("Contact message updated.");
      await onRefresh();
    }
  };

  const deleteMessage = async (id: number) => {
    if (!confirm("Delete this contact message?")) return;
    const res = await fetch(`/api/admin/contact-messages?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onNotify("Contact message deleted.");
      await onRefresh();
    }
  };

  if (mode === "orders") {
    const filtered = orders.filter(
      (o) =>
        !search ||
        o.orderRef.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName.toLowerCase().includes(search.toLowerCase()) ||
        o.phone.includes(search)
    );

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-[#3D050C]">
            Customer Orders ({filtered.length})
          </h2>
          <input
            type="search"
            placeholder="Search by ref, name, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2 rounded-full bg-white border border-[#D4A143]/50 text-sm w-full sm:w-72"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/40 p-8 text-center text-sm text-[#664941]">
            No customer orders found.
          </div>
        ) : (
          filtered.map((o) => (
            <div
              key={o.id}
              className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-4 sm:p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono font-bold text-[#5E0B15]">
                    {o.orderRef} • ₹{o.totalAmount}
                  </p>
                  <p className="text-sm font-semibold text-[#3D050C]">
                    {o.customerName} •{" "}
                    <a href={`tel:${o.phone}`} className="underline">
                      {o.phone}
                    </a>
                  </p>
                  <p className="text-xs text-[#664941]">
                    {o.orderType.toUpperCase()} — {o.address} ({o.pincode})
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                    className="px-3 py-1.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/50 text-xs font-semibold text-[#3D050C]"
                  >
                    {[
                      "Order Placed",
                      "Order Accepted",
                      "Preparing",
                      "Ready for Pickup",
                      "Out for Delivery",
                      "Delivered",
                      "Cancelled",
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <select
                    value={o.paymentStatus}
                    onChange={(e) => updatePaymentStatus(o.id, e.target.value as PaymentStatus)}
                    className="px-3 py-1.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/50 text-xs font-semibold text-[#3D050C]"
                  >
                    <option value="pending">Payment: Pending</option>
                    <option value="awaiting_verification">Payment: Awaiting Verification</option>
                    <option value="paid">Payment: Paid</option>
                    <option value="failed">Payment: Failed</option>
                  </select>
                </div>
              </div>
              <div className="text-xs text-[#664941] bg-[#FDF7EC] rounded-xl p-3 flex flex-wrap justify-between gap-2">
                <span>
                  Items: {o.items.map((i) => `${i.quantity}× ${i.name}`).join(", ")}
                </span>
                <span>
                  Subtotal: ₹{o.subtotal} • Tax: ₹{o.taxAmount} • Delivery: ₹{o.deliveryCharge}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    );
  }

  if (mode === "messages") {
    return (
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#3D050C]">
          Contact Messages ({messages.length})
        </h2>
        {messages.length === 0 ? (
          <div className="bg-white/95 rounded-2xl border border-[#D4A143]/40 p-8 text-center text-sm text-[#664941]">
            No contact messages yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`bg-white/95 rounded-2xl border p-4 space-y-2.5 shadow-xs ${
                  m.isRead ? "border-[#D4A143]/35" : "border-[#5E0B15] ring-1 ring-[#5E0B15]/20"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-sm text-[#3D050C]">{m.subject}</p>
                    <p className="text-xs text-[#664941]">
                      {m.name} • {m.phone} {m.email ? `• ${m.email}` : ""}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF7EC] text-[#5E0B15] border border-[#D4A143]/40">
                    {m.status}
                  </span>
                </div>
                <p className="text-sm text-[#3D050C] bg-[#FDF7EC] rounded-xl p-3">{m.message}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!m.isRead && (
                    <button
                      type="button"
                      onClick={() => updateMessage(m.id, { isRead: true, status: "READ" })}
                      className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => updateMessage(m.id, { isArchived: !m.isArchived, status: "ARCHIVED" })}
                    className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Archive className="w-3.5 h-3.5" />
                    <span>{m.isArchived ? "Unarchive" : "Archive"}</span>
                  </button>
                  <a
                    href={`tel:${m.phone}`}
                    className="px-3 py-1 rounded-full bg-[#FDF7EC] text-[#5E0B15] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  {m.email && (
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}`}
                      className="px-3 py-1 rounded-full bg-[#FDF7EC] text-[#5E0B15] text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Email</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteMessage(m.id)}
                    className="px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-semibold inline-flex items-center gap-1 ml-auto cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Bookings (Table Reservations & Banquet Enquiries)
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3">
        <h2 className="font-display text-xl font-bold text-[#3D050C]">
          Table Reservations ({reservations.length})
        </h2>
        {reservations.length === 0 ? (
          <p className="text-sm text-[#664941]">No table reservations yet.</p>
        ) : (
          reservations.map((r) => (
            <div
              key={r.id}
              className="p-3.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/30 space-y-2 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#3D050C]">
                    {r.reservationRef} • {r.customerName}
                  </p>
                  <p className="text-xs text-[#664941]">
                    {r.reservationDate} at {r.reservationTime} • {r.guestCount} guests •{" "}
                    <a href={`tel:${r.phone}`} className="underline font-semibold">
                      {r.phone}
                    </a>
                  </p>
                  {r.specialRequests && (
                    <p className="text-xs text-[#8B1524] mt-1">Note: {r.specialRequests}</p>
                  )}
                </div>
                <select
                  value={r.status}
                  onChange={(e) => updateReservation(r.id, e.target.value)}
                  className="px-2.5 py-1 rounded-lg bg-white border border-[#D4A143]/50 text-xs font-semibold"
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONFIRMED">Confirmed</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="bg-white/95 rounded-2xl border border-[#D4A143]/45 p-5 space-y-3">
        <h2 className="font-display text-xl font-bold text-[#3D050C]">
          Banquet Enquiries ({enquiries.length})
        </h2>
        {enquiries.length === 0 ? (
          <p className="text-sm text-[#664941]">No banquet enquiries yet.</p>
        ) : (
          enquiries.map((e) => (
            <div
              key={e.id}
              className="p-3.5 rounded-xl bg-[#FDF7EC] border border-[#D4A143]/30 space-y-2 text-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#3D050C]">
                    {e.enquiryRef} • {e.customerName}
                  </p>
                  <p className="text-xs text-[#664941]">
                    {e.eventType} on {e.eventDate} • {e.guestCount} guests •{" "}
                    <a href={`tel:${e.phone}`} className="underline font-semibold">
                      {e.phone}
                    </a>
                  </p>
                  {e.message && <p className="text-xs text-[#664941] mt-1">{e.message}</p>}
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={e.status}
                    onChange={(ev) => updateEnquiry(e.id, ev.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#D4A143]/50 text-xs font-semibold"
                  >
                    <option value="NEW">New</option>
                    <option value="CONTACTED">Contacted</option>
                    <option value="DISCUSSION">Discussion</option>
                    <option value="QUOTATION_SENT">Quotation Sent</option>
                    <option value="CONFIRMED">Confirmed / Booked</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => deleteEnquiry(e.id)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer"
                    title="Delete enquiry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
