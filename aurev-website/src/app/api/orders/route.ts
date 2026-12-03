import { db, isDatabaseConfigured } from "@/db";
import { orders, type Order, type OrderItem } from "@/db/schema";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { randomBytes, randomUUID } from "node:crypto";
import { getOrderableProducts } from "@/lib/products";
import { notifyOwner } from "@/lib/whatsapp";
import { whatsappReceiptUrl } from "@/lib/receipt";
import { rateLimited } from "@/lib/rate-limit";

const schema = z.object({
  requestKey: z.string().uuid(),
  customerName: z.string().trim().min(2, "Please enter your full name.").max(100),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, "Please enter a valid phone number.").refine((value) => { const digits = value.replace(/\D/g, "").length; return digits >= 10 && digits <= 15; }, "Please enter a valid phone number."),
  email: z.union([z.string().trim().email().max(254), z.literal("")]).optional(),
  address: z.string().trim().min(8, "Please enter a complete delivery address.").max(400),
  city: z.string().trim().min(2, "Please enter your city.").max(100),
  country: z.string().trim().min(2, "Please enter your country / region.").max(60),
  postalCode: z.string().trim().max(12).optional(), notes: z.string().trim().max(600).optional(),
  paymentMethod: z.enum(["cod", "advance"]), consent: z.literal(true),
  items: z.array(z.object({ productId: z.string().max(100), size: z.string().max(10), color: z.string().max(60), quantity: z.number().int().min(1).max(10) })).min(1).max(20),
});
const orderPayload = (order: Order) => ({ id: order.id, orderNumber: order.orderNumber, notificationStatus: order.notificationStatus, whatsappUrl: whatsappReceiptUrl(order) });
const orderResponse = (order: Order) => Response.json(orderPayload(order));
const nextOrderNumber = () => `AUR-${randomBytes(5).toString("hex").toUpperCase()}`;

export async function POST(request: Request) {
  if (rateLimited(request, "order", 15)) return Response.json({ error: "Too many requests. Please wait a few minutes, or contact us on WhatsApp." }, { status: 429 });
  let body;
  try { const raw = await request.text(); if (raw.length > 30000) return Response.json({ error: "Your request is too large." }, { status: 413 }); body = JSON.parse(raw); }
  catch { return Response.json({ error: "Invalid request. Please check your details." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message || "Please check your details." }, { status: 400 });
  const input = parsed.data;
  if (input.items.reduce((sum, item) => sum + item.quantity, 0) > 50) return Response.json({ error: "For orders over 50 pieces, please contact our team directly." }, { status: 400 });

  // Validate every selected piece against the catalog (database-backed when
  // available, curated catalog otherwise) before anything is created.
  const products = await getOrderableProducts();
  const seen = new Set<string>();
  const items: OrderItem[] = [];
  for (const item of input.items) {
    const product = products.find((value) => value.id === item.productId);
    const color = product?.colors.find((value) => value.name === item.color);
    const key = `${item.productId}|${item.size}|${item.color}`;
    if (!product || !product.sizes.includes(item.size) || !color || seen.has(key)) return Response.json({ error: "A selected piece or option is no longer available. Please review your bag." }, { status: 400 });
    seen.add(key);
    items.push({ productId: product.id, name: product.name, image: color.image || product.image, size: item.size, color: color.name, quantity: item.quantity });
  }

  // Stateless mode: no database configured. Build the receipt from the
  // validated request so customers can still confirm and send it on WhatsApp;
  // the response carries the full order so the browser can keep a copy.
  if (!isDatabaseConfigured) {
    const order: Order = {
      id: randomUUID(),
      orderNumber: nextOrderNumber(),
      requestKey: input.requestKey,
      customerName: input.customerName,
      phone: input.phone,
      email: input.email || null,
      address: input.address,
      city: input.city,
      postalCode: input.postalCode || null,
      country: input.country,
      notes: input.notes || null,
      paymentMethod: input.paymentMethod,
      items,
      status: "request_received",
      notificationStatus: "manual",
      createdAt: new Date(),
    };
    return Response.json({ ...orderPayload(order), order });
  }

  try {
    const [existing] = await db.select().from(orders).where(eq(orders.requestKey, input.requestKey)).limit(1);
    if (existing) return orderResponse(existing);
    const [created] = await db.insert(orders).values({
      orderNumber: nextOrderNumber(), requestKey: input.requestKey,
      customerName: input.customerName, phone: input.phone, email: input.email || null,
      address: input.address, city: input.city, postalCode: input.postalCode || null, country: input.country, notes: input.notes || null,
      paymentMethod: input.paymentMethod, items,
    }).onConflictDoNothing({ target: orders.requestKey }).returning();
    if (!created) {
      const [duplicate] = await db.select().from(orders).where(eq(orders.requestKey, input.requestKey)).limit(1);
      if (duplicate) return orderResponse(duplicate);
      throw new Error("Order could not be created");
    }
    const notificationStatus = await notifyOwner(created);
    try { await db.update(orders).set({ notificationStatus }).where(eq(orders.id, created.id)); }
    catch { console.error("Notification status could not be updated; order remains saved."); }
    return orderResponse({ ...created, notificationStatus });
  } catch (error) {
    console.error("Order request could not be saved.", error instanceof Error ? error.name : "Unknown error");
    return Response.json({ error: "We couldn’t save your request just now. Your bag is safe—please try again." }, { status: 503 });
  }
}