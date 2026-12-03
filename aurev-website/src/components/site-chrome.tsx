"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight, Search, ShoppingBag, Heart, Menu, ArrowUpRight, MessageCircle, Check, LoaderCircle, Sparkle } from "lucide-react";
import { useStore } from "./store-provider";
import { Dialog } from "./dialog";

export function Brand({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="AUREV Fashion home">
    <svg className="brand-symbol" width="42" height="44" viewBox="0 0 42 44" fill="none" aria-hidden="true"><path d="M4 10h7c4 0 6 2 6 6v10c0 3 2 5 5 5s5-2 5-5V10h10v15c0 10-6 16-15 16S6 35 6 25v-7" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M22 9V4" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
    <span className="brand-divider" /><span className="brand-type">AUREV<span>FASHION</span></span>
  </Link>;
}

export function Announcement() {
  return <div className="announcement"><span><Sparkle size={10} fill="currentColor" /> A different class of everyday. <Link href="/collections" className="announcement-emphasis">Discover the AUREV collection</Link><ArrowUpRight size={12} /></span><span className="announcement-region">PAKISTAN · A WORLDWIDE MINDSET</span></div>;
}

export function SiteHeader({ framed = false }: { framed?: boolean }) {
  const { count, setCartOpen, setSearchOpen, wishlist } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  return <>
    <header className={`site-header ${framed ? "framed-header" : "standard-header"}`}>
      <Brand />
      <nav className="desktop-nav" aria-label="Main navigation">
        <Link href="/collections?edit=men">Men</Link><Link href="/collections?edit=women">Women</Link><Link href="/collections?edit=casual">Casual</Link><Link href="/collections?edit=winter">Winter</Link><span className="nav-separator" /><Link href="/info/about" className="brand-nav">The Brand <ArrowUpRight size={12} /></Link>
      </nav>
      <div className="header-actions">
        <button className="icon-button" onClick={() => setSearchOpen(true)} aria-label="Search collection"><Search size={21} strokeWidth={1.6} /></button>
        <Link href="/collections?saved=1" className="icon-button saved-link" aria-label={`Saved pieces${wishlist.length ? `, ${wishlist.length} saved` : ""}`}><Heart size={20} strokeWidth={1.6} />{wishlist.length > 0 && <span className="tiny-dot" />}</Link>
        <button className="icon-button bag-button" onClick={() => setCartOpen(true)} aria-label={`Open shopping bag, ${count} items`}><ShoppingBag size={21} strokeWidth={1.6} /><span className="bag-count">{count}</span></button>
        <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Open navigation menu"><Menu size={22} /></button>
      </div>
    </header>
    <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Explore AUREV" drawer>
      <nav className="mobile-navigation" aria-label="Mobile navigation">{[["All pieces", "/collections"], ["Men", "/collections?edit=men"], ["Women", "/collections?edit=women"], ["Casual", "/collections?edit=casual"], ["Winter", "/collections?edit=winter"], ["Saved pieces", "/collections?saved=1"], ["Our story", "/info/about"]].map(([label, href]) => <Link href={href} key={label} onClick={() => setMenuOpen(false)}>{label}<ArrowUpRight size={18} /></Link>)}</nav>
      <p className="muted small">Style that speaks before you do.</p>
    </Dialog>
  </>;
}

export function Footer() {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState("loading");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: new FormData(form).get("email") }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Please try again.");
      setState("success"); setMessage("You’re on the list. Welcome to the inner circle."); form.reset();
    } catch (error) { setState("error"); setMessage(error instanceof Error ? error.message : "Please try again."); }
  }
  return <footer className="site-footer">
    <div className="newsletter-row"><div><p className="eyebrow">THE INNER CIRCLE</p><h2>Good style. First access.</h2><p className="muted">New drops, considered edits, and a little something extra.</p></div>
      <form className="newsletter-form" onSubmit={subscribe}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><div className="newsletter-input"><input id="newsletter-email" name="email" type="email" placeholder="Your email address" required maxLength={254} disabled={state === "loading"} /><button type="submit" aria-label="Join the inner circle" disabled={state === "loading"}>{state === "loading" ? <LoaderCircle className="spin" size={20} /> : state === "success" ? <Check size={21} /> : <ArrowRight size={22} />}</button></div><p className={`newsletter-message ${state === "error" ? "error-text" : ""}`} role="status">{message || "Only the good things. Unsubscribe anytime."}</p></form>
    </div>
    <div className="footer-main"><div className="footer-brand"><Brand compact /><p>For the ones who stand apart.<br />Not just fashion. A state of mind.</p><a className="footer-whatsapp" href="https://wa.me/923706949224" target="_blank" rel="noreferrer"><MessageCircle size={16} /> Let’s talk style <ArrowUpRight size={13} /></a></div>
      <div><h3>THE COLLECTION</h3><Link href="/collections?category=Jackets">Jackets</Link><Link href="/collections?category=Hoodies">Hoodies</Link><Link href="/collections?category=T-Shirts">T-Shirts</Link><Link href="/collections">Shop all pieces</Link></div>
      <div><h3>HERE TO HELP</h3><Link href="/info/delivery">Delivery & returns</Link><Link href="/info/sizing">Find your fit</Link><a href="https://wa.me/923706949224" target="_blank" rel="noreferrer">Contact us</a><Link href="/info/privacy">Privacy policy</Link></div>
      <div className="footer-note"><h3>THE AUREV STANDARD</h3><p>Considered details.<br />Uncompromising character.<br />Extraordinary, every day.</p><span>DESIGNED TO BE DIFFERENT <Sparkle size={12} /></span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} AUREV Fashion. All rights reserved.</span><span>MADE FOR YOUR NEXT CHAPTER.</span><span>PAKISTAN <span className="gold-dot" /></span></div>
  </footer>;
}
