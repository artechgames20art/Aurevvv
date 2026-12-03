import Link from "next/link";
import { ArrowUpRight, ShieldCheck, Truck, MessageCircle, Shirt } from "lucide-react";
import { Hero } from "@/components/hero";
import { Collection } from "@/components/collection";
import { getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const products = await getProducts();
  return <main id="main-content"><Hero /><Collection products={products} home />
    <section className="brand-story-band"><span className="story-watermark" aria-hidden="true">AUREV</span><div><p className="eyebrow">MORE THAN WHAT YOU WEAR.</p><h2>Not just worn.<br /><span>Remembered.</span></h2></div><div className="story-description"><p>We believe the best thing you can wear is a point of view. Considered fabrics, confident silhouettes, and details that set you apart. That’s the AUREV way.</p><Link href="/info/about" className="text-link">Meet the brand <ArrowUpRight size={16} /></Link></div></section>
    <section className="service-strip" aria-label="The AUREV promise"><div><ShieldCheck size={27} strokeWidth={1.2} /><span><strong>Quality, without compromise.</strong><p>Every detail, thoughtfully considered.</p></span></div><div><Truck size={27} strokeWidth={1.2} /><span><strong>From us to your doorstep.</strong><p>Delivery across Pakistan.</p></span></div><div><Shirt size={27} strokeWidth={1.2} /><span><strong>Your fit. Your expression.</strong><p>Made to be unmistakably you.</p></span></div><div><MessageCircle size={25} strokeWidth={1.2} /><span><strong>A real person, always.</strong><p>Personal assistance on WhatsApp.</p></span></div></section>
  </main>;
}
