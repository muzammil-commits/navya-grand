import type { Order } from "./types";

const DEFAULT_WHATSAPP_NUMBER = "919154330011";

/**
 * Normalizes a WhatsApp phone number to digits-only international format (e.g. 919154330011).
 */
export function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_WHATSAPP_NUMBER;
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

/**
 * Formats a normalized WhatsApp number for human-readable display (e.g. +91 91543 30011).
 */
export function formatWhatsAppDisplayNumber(raw?: string | null): string {
  const digits = normalizeWhatsAppNumber(raw);
  if (digits.length === 12 && digits.startsWith("91")) {
    const local = digits.slice(2);
    return `+91 ${local.slice(0, 5)} ${local.slice(5)}`;
  }
  return `+${digits}`;
}

function getPaymentMethodLabel(method: Order["paymentMethod"]): string {
  switch (method) {
    case "cod":
      return "Cash on Delivery";
    case "pickup":
      return "Pay at Pickup Counter";
    case "upi":
      return "Direct UPI Transfer";
    case "gateway":
      return "Online Payment Gateway";
    default:
      return String(method).toUpperCase();
  }
}

/**
 * Formats a grand, structured WhatsApp order message containing customer details,
 * all selected items with prices, and the complete bill summary.
 */
export function formatOrderWhatsAppMessage(
  order: Order,
  taxRatePercent = 5
): string {
  const divider = "━━━━━━━━━━━━━━━━━━━━";
  const orderDate = new Date(order.createdAt || Date.now()).toLocaleString(
    "en-IN",
    {
      timeZone: "Asia/Kolkata",
      dateStyle: "medium",
      timeStyle: "short",
    }
  );

  const fulfillmentLabel =
    order.orderType === "delivery"
      ? "Home Delivery 🛵"
      : "Restaurant Takeaway 🛍️";

  const paymentStatusLabel = order.paymentStatus
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  const lines: string[] = [
    "✨ *NAVYA GRAND — NEW ORDER* ✨",
    "🏛️ _Authentic Andhra & Multi-Cuisine Dining_",
    divider,
    `🧾 *Order Ref:* \`${order.orderRef}\``,
    `📅 *Date & Time:* ${orderDate}`,
    `🚚 *Order Type:* ${fulfillmentLabel}`,
    `💳 *Payment:* ${getPaymentMethodLabel(order.paymentMethod)} (${paymentStatusLabel})`,
  ];

  if (order.paymentRef) {
    lines.push(`🔖 *UPI / Payment Ref:* ${order.paymentRef}`);
  }

  lines.push(divider, "👤 *CUSTOMER DETAILS*");
  lines.push(`• *Name:* ${order.customerName}`);
  lines.push(`• *Phone:* ${order.phone}`);
  if (order.email) {
    lines.push(`• *Email:* ${order.email}`);
  }

  if (order.orderType === "delivery") {
    lines.push(`• *Address:* ${order.address}`);
    if (order.landmark) {
      lines.push(`• *Landmark:* ${order.landmark}`);
    }
    lines.push(`• *City / Pincode:* ${order.city} – ${order.pincode}`);
  } else {
    lines.push(
      "• *Pickup Location:* Navya Grand, Vidyanagar Main Road, Guntur"
    );
  }

  if (order.instructions) {
    lines.push(`• *Order Note:* _${order.instructions}_`);
  }

  lines.push(divider, "🍽️ *SELECTED ITEMS*");

  order.items.forEach((item, idx) => {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    lines.push(`${idx + 1}. *${item.name}*${variant}`);
    lines.push(
      `   ${item.quantity} × ₹${item.unitPrice} = *₹${item.lineTotal}*`
    );
    if (item.instructions) {
      lines.push(`   _Note: ${item.instructions}_`);
    }
  });

  lines.push(divider, "💰 *BILL SUMMARY*");
  lines.push(`• *Subtotal:* ₹${order.subtotal}`);
  lines.push(`• *GST (${taxRatePercent}%):* ₹${order.taxAmount}`);
  lines.push(
    `• *Delivery Charge:* ${
      order.deliveryCharge === 0 ? "FREE" : `₹${order.deliveryCharge}`
    }`
  );
  if (order.discountAmount > 0) {
    lines.push(`• *Discount:* -₹${order.discountAmount}`);
  }

  lines.push(divider);
  lines.push(`👑 *GRAND TOTAL: ₹${order.totalAmount}*`);
  lines.push(divider);
  lines.push(`⏱️ *Est. Prep Time:* ${order.estimatedTime}`);
  lines.push("🙏 _Thank you for ordering with Navya Grand, Guntur!_");

  return lines.join("\n");
}

/**
 * Builds a wa.me URL pre-filled with the formatted order message.
 */
export function getOrderWhatsAppUrl(
  order: Order,
  whatsappNumber?: string | null,
  taxRatePercent = 5
): string {
  const number = normalizeWhatsAppNumber(whatsappNumber);
  const text = formatOrderWhatsAppMessage(order, taxRatePercent);
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
