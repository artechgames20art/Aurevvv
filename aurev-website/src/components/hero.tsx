"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, ShieldCheck, Zap, Shirt, Snowflake, ChevronLeft, ChevronRight, Pause, Play, ShoppingBag, ArrowDown } from "lucide-react";
import { SiteHeader } from "./site-chrome";
import { catalog } from "@/lib/catalog";

export function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const product = catalog[active];
  return <>
    <section className="hero-shell" aria-label="AUREV premium collection">
      <SiteHeader framed />
      <div className="hero-main">
        <div className="hero-copy">
          <div className="hero-eyebrow"><span>THE PREMIUM COLLECTION</span><i /></div>
          <h1>ONLY FOR<br /><span>MILLIONAIRES.</span></h1>
          <p className="hero-tagline">Style that speaks before you do.</p>
          <p className="hero-description">Exceptional pieces for those who think differently.</p>
          <Link className="hero-cta" href="#collection"><ShoppingBag size={17} /><span>Explore the collection</span><ArrowUpRight size={20} /></Link>
          <div className="hero-benefits">
            <div><ShieldCheck size={28} strokeWidth={1.35} /><span>PREMIUM<br />QUALITY</span></div><i /><div><Zap size={27} strokeWidth={1.4} /><span>NATIONWIDE<br />DELIVERY</span></div><i /><div><Shirt size={28} strokeWidth={1.4} /><span>TIMELESS<br />STYLE</span></div>
          </div>
        </div>
        <div className={`hero-art ${paused ? "art-paused" : ""}`}>
          <div className="hero-aura" /><div className="hero-stripes"><i /><i /><i /></div>
          <span className="hero-art-caption">AUREV ATELIER — VOL. 01</span>
          <div className="orbit orbit-back" />
          <div className="jacket-float" key={product.id}><img className={`hero-product hero-product-${active}`} src={product.image} alt={product.name} width={900} height={1100} fetchPriority="high" /></div>
          <div className="orbit orbit-front" />
          <div className="pedestal pedestal-bottom" /><div className="pedestal pedestal-top" /><div className="pedestal-shadow" />
          <Link className="winter-badge" href="/collections?edit=winter"><Snowflake size={24} strokeWidth={1.2} /><span>THE WINTER<br /><strong>COLLECTION</strong></span><ArrowUpRight size={15} /></Link>
          <button className="motion-control" onClick={() => setPaused(!paused)} aria-label={paused ? "Play jacket animation" : "Pause jacket animation"}>{paused ? <Play size={12} fill="currentColor" /> : <Pause size={12} fill="currentColor" />}</button>
        </div>
      </div>
      <div className="hero-bottom"><span><span className="gold-dot" /> INDIVIDUALITY, BY DESIGN.</span><div className="hero-slide-controls"><span>{product.name}</span><button aria-label="Previous featured piece" onClick={() => setActive((active + catalog.length - 1) % catalog.length)}><ChevronLeft size={15} /></button><span className="slide-number">0{active + 1} <i>/</i> 0{catalog.length}</span><button aria-label="Next featured piece" onClick={() => setActive((active + 1) % catalog.length)}><ChevronRight size={15} /></button></div></div>
    </section>
    <div className="hero-after"><span>LESS ORDINARY. <strong>MORE YOU.</strong></span><span className="after-center">PREMIUM ESSENTIALS. UNMISTAKABLY AUREV.</span><Link href="#collection">Find your signature <ArrowDown size={15} /></Link></div>
  </>;
}
