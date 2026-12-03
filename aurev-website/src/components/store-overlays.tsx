"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, ShoppingBag, Minus, Plus, Trash2, Search, LoaderCircle, ShieldCheck } from "lucide-react";
import { Dialog } from "./dialog";
import { useStore } from "./store-provider";
import { catalog } from "@/lib/catalog";
import type { Product } from "@/db/schema";

export function StoreOverlays() {
  const { cart, count, cartOpen, setCartOpen, updateQuantity, removeItem, searchOpen, setSearchOpen } = useStore();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>(catalog);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true); setSearchError(false);
      try {
        const response = await fetch(`/api/products?q=${encodeURIComponent(query)}`, { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const data = await response.json();
        setResults(data.products);
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") { setSearchError(true); setResults([]); }
      } finally { if (!controller.signal.aborted) setSearching(false); }
    }, 200);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [query, searchOpen]);

  return <>
    <Dialog open={cartOpen} onClose={() => setCartOpen(false)} title={`Your bag (${count})`} drawer className="bag-dialog">
      {cart.length ? <><p className="bag-intro">Excellent choices. Make them yours.</p><div className="bag-items">{cart.map((item) => <div className="bag-item" key={item.key}><Link href={`/products/${item.productId}`} onClick={() => setCartOpen(false)} className="bag-item-image"><img src={item.image} alt={item.name} width={100} height={120} /></Link><div className="bag-item-details"><Link href={`/products/${item.productId}`} onClick={() => setCartOpen(false)}>{item.name}</Link><p>{item.color} <span> / </span> Size {item.size}</p><div className="bag-item-controls"><div className="quantity-control"><button onClick={() => updateQuantity(item.key, item.quantity - 1)} disabled={item.quantity <= 1} aria-label={`Decrease quantity of ${item.name}`}><Minus size={13} /></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.key, item.quantity + 1)} disabled={item.quantity >= 10} aria-label={`Increase quantity of ${item.name}`}><Plus size={13} /></button></div><button className="icon-button remove-item" onClick={() => removeItem(item.key)} aria-label={`Remove ${item.name}`}><Trash2 size={16} /></button></div></div></div>)}</div><div className="bag-footer"><div className="bag-summary"><span>Your selection</span><strong>{count} {count === 1 ? "piece" : "pieces"}</strong></div><p>Our team will personally confirm availability and purchase details with you.</p><Link className="button button-gold full-width" href="/checkout" onClick={() => setCartOpen(false)}>Apply for purchase <ArrowRight size={18} /></Link><button className="continue-shopping" onClick={() => setCartOpen(false)}>Continue exploring</button><span className="secure-note"><ShieldCheck size={14} /> YOUR DETAILS, HANDLED WITH CARE</span></div></> : <div className="empty-state bag-empty"><ShoppingBag size={48} strokeWidth={1} /><p className="eyebrow">A LITTLE ROOM FOR SOMETHING GOOD</p><h3>Your next signature awaits.</h3><p>Explore the collection and add the pieces that feel like you.</p><Link href="/collections" className="button button-gold" onClick={() => setCartOpen(false)}>Discover AUREV <ArrowRight size={17} /></Link></div>}
    </Dialog>
    <Dialog open={searchOpen} onClose={() => setSearchOpen(false)} title="Find your next signature" className="search-dialog">
      <div className="search-field"><Search size={21} /><input aria-label="Search products" placeholder="Try jackets, hoodies, or a signature piece…" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />{searching && <LoaderCircle size={19} className="spin" />}</div>
      <div className="search-suggestions"><span>EXPLORE</span>{["Jackets", "Hoodies", "T-Shirts"].map((term) => <button onClick={() => setQuery(term)} key={term}>{term}<ArrowUpRight size={11} /></button>)}</div>
      <p className="search-result-label">{query ? `${results.length} MATCHING PIECES` : "THE CURRENT EDIT"}</p>
      <div className="search-results">{results.map((product) => <Link href={`/products/${product.id}`} key={product.id} onClick={() => setSearchOpen(false)}><span className="search-result-image"><img src={product.image} alt="" width={64} height={76} /></span><span><small>{product.category}</small><strong>{product.name}</strong></span><ArrowUpRight size={18} /></Link>)}</div>
      {!results.length && !searching && <div className="empty-state"><Search size={30} strokeWidth={1} /><h3>{searchError ? "Search is taking a moment." : "No pieces found. Yet."}</h3><p>{searchError ? "Please check your connection and try again." : "Try a different name or explore one of our categories."}</p><button className="text-link" onClick={() => { setQuery(""); setSearchError(false); setResults(catalog); }}>Explore all pieces <ArrowRight size={16} /></button></div>}
    </Dialog>
  </>;
}
