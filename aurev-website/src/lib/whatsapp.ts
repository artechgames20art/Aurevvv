import type { Order } from "@/db/schema";
import { WHATSAPP_NUMBER } from "./receipt";

// An approved utility template with eight positional BODY parameters is required.
// A Meta API acknowledgement means queued, never guaranteed delivery.
export async function notifyOwner(order: Order): Promise<"queued" | "manual" | "failed"> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const template = process.env.WHATSAPP_RECEIPT_TEMPLATE;
  if (!token || !phoneId || !template) return "manual";
  const values = [
    order.orderNumber, order.customerName, order.phone,
    `${order.address}, ${[order.city, order.postalCode, order.country].filter(Boolean).join(", ")}`,
    order.items.map((item) => `${item.quantity} × ${item.name} (${item.size}, ${item.color})`).join("; "),
    order.paymentMethod === "cod" ? "Cash on Delivery — unpaid" : "Advance payment — unpaid, instructions requested",
    order.email || "Not provided", order.notes || "No additional notes",
  ];
  try {
    const response = await fetch(`https://graph.facebook.com/${process.env.WHATSAPP_API_VERSION || "v23.0"}/${encodeURIComponent(phoneId)}/messages`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to: WHATSAPP_NUMBER, type: "template", template: { name: template, language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US" }, components: [{ type: "body", parameters: values.map((text) => ({ type: "text", text: text.replace(/\s+/g, " ").trim() })) }] } }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) { console.error("WhatsApp notification was not accepted:", response.status); return "failed"; }
    const data = await response.json();
    return data.messages?.[0]?.id ? "queued" : "failed";
  } catch { console.error("WhatsApp notification is unavailable; receipt can be sent manually."); return "failed"; }
}
