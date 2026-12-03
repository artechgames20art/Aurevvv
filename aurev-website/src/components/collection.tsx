"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Heart, ArrowRight, SlidersHorizontal } from "lucide-react";
import type { Product } from "@/db/schema";
import { categories } from "@/lib/catalog";
import { useStore } from "./store-provider";

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWishlist } = useStore();
  const saved = wishlist.includes(product.id);
  return <article className="product-card">
    <div className="product-image-wrap">
      {product.tag && <span className={`product-tag ${product.tag === "NEW ARRIVAL" ? "tag-new" : ""}`}>{product.tag}</span>}
      <button className={`wishlist-button ${saved ? "is-saved" : ""}`} onClick={() => toggleWishlist(product.id)} aria-label={`${saved ? "Remove" : "Save"} ${product.name}${saved ? " from saved pieces" : ""}`} aria-pressed={saved}><Heart size={17} strokeWidth={1.4} fill={saved ? "currentColor" : "none"} /></button>
      <Link href={`/products/${product.id}`} className="product-image-link" aria-label={`View ${product.name}`}><img src={product.image} alt={product.name} width={600} height={700} loading="lazy" /><span className="product-discover">Discover the piece <ArrowUpRight size={16} /></span></Link>
      <span className="product-watermark">AUREV</span>
    </div>
    <div className="product-card-info"><p className="product-category">{product.category} <span>·</span> THE SIGNATURE EDIT</p><Link href={`/products/${product.id}`} className="product-name">{product.name}<ArrowUpRight size={17} /></Link><div className="product-card-bottom"><div className="color-preview">{product.colors.map((color) => <span key={color.name} style={{ background: color.hex }} title={color.name} />)}<span className="color-count">{product.colors.length} {product.colors.length === 1 ? "color" : "colors"}</span></div><span>S — XXL</span></div></div>
  </article>;
}

export function Collection({ products, home = false, initialCategory = "All Pieces", savedOnly = false }: { products: Product[]; home?: boolean; initialCategory?: string; savedOnly?: boolean }) {
  const [category, setCategory] = useState(categories.includes(initialCategory) ? initialCategory : "All Pieces");
  const [sort, setSort] = useState("curated");
  const { wishlist } = useStore();
  let filtered = products.filter((product) => (category === "All Pieces" || product.category === category) && (!savedOnly || wishlist.includes(product.id)));
  if (sort === "name") filtered = [...filtered].sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "newest") filtered = [...filtered].sort((a, b) => (b.tag === "NEW ARRIVAL" ? 1 : 0) - (a.tag === "NEW ARRIVAL" ? 1 : 0));
  return <section className={`collection-section ${home ? "home-collection" : "full-collection"}`} id="collection">
    {home && <div className="section-heading"><div><p className="eyebrow">CURATED. NOT COMPLICATED.</p><h2>Find your <span>signature.</span></h2></div><Link href="/collections" className="text-link">Explore all pieces <ArrowUpRight size={16} /></Link></div>}
    <div className="collection-toolbar"><div className="collection-tabs" aria-label="Product categories">{categories.map((item) => <button key={item} className={category === item ? "active" : ""} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}{item === "All Pieces" && <span>{products.filter((p) => !savedOnly || wishlist.includes(p.id)).length.toString().padStart(2, "0")}</span>}</button>)}</div>{home ? <span className="collection-count">MADE TO MAKE AN IMPRESSION</span> : <label className="sort-control"><SlidersHorizontal size={14} /><span className="sr-only">Sort products</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="curated">Curated order</option><option value="name">Name: A–Z</option><option value="newest">New arrivals</option></select></label>}</div>
    {filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard product={product} key={product.id} />)}</div> : <div className="empty-state"><Heart size={36} strokeWidth={1} /><h3>{savedOnly ? "Keep your favorites close." : "Something good is on its way."}</h3><p>{savedOnly ? "Tap the heart on a piece you love. It will be waiting right here." : "Explore our other categories to find your next signature piece."}</p><Link href="/collections" className="button button-gold">Explore the collection <ArrowRight size={17} /></Link></div>}
    {home && <p className="collection-footnote"><span className="gold-dot" /> Every detail considered. Every piece, a statement.</p>}
  </section>;
}
