import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, ChevronRight, MessageCircle } from "lucide-react";
import { SiteHeader } from "@/components/site-chrome";
import { SizeTable } from "@/components/product-detail";

const pages: Record<string, { title: string; eyebrow: string; heading: string; intro: string; body: ReactNode }> = {
  about: {
    title: "The AUREV Way", eyebrow: "INDIVIDUALITY, BY DESIGN.", heading: "Not just fashion. A point of view.",
    intro: "AUREV is for the ones who were never meant to blend in. We believe the most compelling thing you can wear is a little of yourself.",
    body: <><h2>A different class of everyday.</h2><p>Our collection brings together considered essentials and defining layers. The silhouette of a great varsity. The weight of an everyday tee. The easy confidence of an oversized hoodie. Pieces that earn their place in your wardrobe, not just your feed.</p><h2>Only for millionaires. In mindset.</h2><p>It is not about what is in your account. It is about how you see yourself. A little ambition. A lot of character. The confidence to be unmistakably you.</p><h2>Details speak.</h2><p>Texture, proportion, and thoughtful finishing make all the difference. We look for the small things that turn an ordinary piece into your next signature.</p><h2>A more personal way to shop.</h2><p>Choose your piece, find your fit, and apply for purchase. Our team will personally confirm availability, delivery, and payment details on WhatsApp. A real conversation, with a real person.</p><Link href="/collections" className="button button-gold">Find your signature <ArrowUpRight size={17} /></Link></>,
  },
  delivery: {
    title: "Delivery & Returns", eyebrow: "FROM US TO YOUR DOORSTEP.", heading: "Good service is always in style.",
    intro: "We are here to make your AUREV experience straightforward, personal, and considered—from your first question to your next favorite piece.",
    body: <><h2>Delivery worldwide.</h2><p>Enter your complete delivery address, city, country, and a reachable phone number at checkout. Our team will confirm service availability for your location, dispatch timing, and delivery arrangements before your purchase is finalized.</p><h2>How your request works.</h2><ul><li>Select your pieces, sizes, colors, and quantities.</li><li>Complete your delivery details and select a payment preference.</li><li>Confirm your purchase request to save it and generate your receipt.</li><li>Send the prepared receipt to our team on WhatsApp at +92 370 6949224.</li><li>Our team will confirm availability and all purchase details with you.</li></ul><h2>Payment, your way.</h2><p>Choose Cash on Delivery or advance payment. For advance payment, our team will share verified instructions only after confirming your request. This website does not take a payment or mark a purchase as paid.</p><h2>Need a different fit?</h2><p>Please contact us before placing your order if you are unsure about sizing. For any delivery issue, damage, or exchange request, contact our team as soon as you receive your piece and include your request number. We will review your concern and explain the available options. Please keep items unworn and retain their packaging while we help.</p><h2>Your address has changed?</h2><p>Message our team with your request number as soon as possible. We can check whether delivery details can still be updated before dispatch.</p></>,
  },
  sizing: {
    title: "Find Your Fit", eyebrow: "YOUR FIT. YOUR EXPRESSION.", heading: "A good fit changes everything.",
    intro: "Our pieces are designed to feel as good as they look. Use this guide as a starting point, and talk to our team for a more personal recommendation.",
    body: <><h2>Start with your measurements.</h2><SizeTable /><h2>How to measure.</h2><p>Use a flexible tape and measure around the fullest part of your chest, keeping the tape level and relaxed. Measure your waist at its natural narrowest point. Avoid pulling the tape tightly.</p><h2>Make room for your style.</h2><p>Our oversized pieces are already cut with extra room. Choose your usual size for the intended silhouette. If you prefer a closer or more relaxed fit, ask our team for the individual garment measurements before confirming.</p></>,
  },
  privacy: {
    title: "Privacy & Your Details", eyebrow: "YOUR TRUST, THOUGHTFULLY HANDLED.", heading: "Personal style. Private details.",
    intro: "We use the information you share to help you choose your pieces, process your purchase request, and arrange delivery.",
    body: <><h2>What you share.</h2><p>When you apply for purchase, we collect your name, phone number, delivery address, city, optional email and postal code, selected products and variants, payment preference, and any order notes. Your request is stored so our team can process it. This website does not collect card details.</p><h2>WhatsApp receipts.</h2><p>With your consent, your receipt is prepared for AUREV at +92 370 6949224. It includes the information required to process your request. If WhatsApp opens, you must tap Send to share the message. When configured, our WhatsApp Business integration may instead queue a notification to the team. WhatsApp is a third-party service with its own privacy terms.</p><h2>Your saved bag.</h2><p>Your bag and saved pieces are stored locally in your browser so you can come back to them. Clearing your browser storage removes these local preferences. We do not require an account to browse or apply for purchase.</p><h2>Keep your receipt link private.</h2><p>Your receipt has a unique, unlisted link. Anyone you share that link with can view the delivery information on it. Please avoid posting it publicly.</p><h2>The inner circle.</h2><p>If you subscribe, we store your email for collection updates. Joining is optional. You can contact us at any time to request removal from the list.</p><h2>Questions or deletion requests.</h2><p>Contact us on WhatsApp with your request number or subscribed email if you would like to correct or remove your information. We may ask for verification before making changes to protect your details.</p></>,
  },
};
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: pages[slug]?.title || "Page not found" };
}
export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) notFound();
  return <><SiteHeader /><main className="page-container" id="main-content"><div className="info-page"><div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={12} /><span>{page.title}</span></div><div className="page-heading"><p className="eyebrow">{page.eyebrow}</p><h1>{page.heading}</h1><p>{page.intro}</p></div><article className="info-body">{page.body}</article><aside className="info-callout"><div><h3>A real person. A little personal attention.</h3><p>Questions about a piece, your fit, or your request? We’re here to help.</p></div><a className="button button-outline" href="https://wa.me/923706949224" target="_blank" rel="noreferrer"><MessageCircle size={17} /> Talk to AUREV <ArrowUpRight size={15} /></a></aside></div></main></>;
}
