"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, LoaderCircle, ShoppingBag } from "lucide-react";
import type { Order } from "@/db/schema";
import { ReceiptView } from "./receipt-view";

// Shows a receipt stored on this device (stateless orders made without a
// server database). Keeps the receipt link working for the customer who
// placed the request even when nothing is persisted server-side.
export function LocalReceipt({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`aurev-receipt-${id}`);
      setOrder(raw ? (JSON.parse(raw) as Order) : null);
    } catch { setOrder(null); }
  }, [id]);
  if (order === undefined) return <div className="loading-state"><LoaderCircle className="spin" size={28} /><p>Retrieving your receipt…</p></div>;
  if (!order) return <div className="empty-state checkout-empty"><ShoppingBag size={48} strokeWidth={1} /><p className="eyebrow">A LITTLE LATER, PLEASE</p><h1>This receipt isn’t on this device.</h1><p>Receipts are kept privately on the device that placed the request. If you closed WhatsApp before sending, please contact our team and quote your request number.</p><Link href="/collections" className="button button-gold">Back to the collection <ArrowRight size={18} /></Link></div>;
  return <ReceiptView order={order} />;
}