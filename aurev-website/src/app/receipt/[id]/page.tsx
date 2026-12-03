import { notFound } from "next/navigation";
import { db, isDatabaseConfigured } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { SiteHeader } from "@/components/site-chrome";
import { ReceiptView } from "@/components/receipt-view";
import { LocalReceipt } from "@/components/local-receipt";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your Purchase Receipt", robots: { index: false, follow: false } };
export default async function ReceiptPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) notFound();
  if (isDatabaseConfigured) {
    try {
      const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (order) return <><SiteHeader /><main className="page-container" id="main-content"><ReceiptView order={order} /></main></>;
    } catch {
      console.error("Receipt could not be loaded from the database; falling back to the device copy.");
    }
  }
  return <><SiteHeader /><main className="page-container" id="main-content"><LocalReceipt id={id} /></main></>;
}