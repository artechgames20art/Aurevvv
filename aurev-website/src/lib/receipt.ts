import type { Order } from "@/db/schema";

export const WHATSAPP_NUMBER = "923706949224";
export function receiptText(order: Order) {
  return [
    "AUREV FASHION — PURCHASE REQUEST", `Receipt: ${order.orderNumber}`,
    `Date: ${new Date(order.createdAt).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric" })}`,
    "", "CUSTOMER", `Name: ${order.customerName}`, `Phone: ${order.phone}`,
    ...(order.email ? [`Email: ${order.email}`] : []),
    "", "DELIVERY", order.address, `${order.city}${order.postalCode ? `, ${order.postalCode}` : ""}, Pakistan`,
    "", "SELECTED PIECES", ...order.items.map((item, index) => `${index + 1}. ${item.name}\n   Size: ${item.size} | Color: ${item.color} | Qty: ${item.quantity}`),
    "", `Payment preference: ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Advance payment — instructions requested"}`,
    "Payment status: Unpaid", "Status: Purchase request received — awaiting team confirmation",
    ...(order.notes ? ["", `Customer note: ${order.notes}`] : []),
    "", "Please confirm availability and purchase details for my selection.", "AUREV FASHION | Style that speaks before you do.",
  ].join("\n");
}
export function whatsappReceiptUrl(order: Order) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(receiptText(order))}`;
}
