"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, ChevronRight, Heart, Minus, Plus, Ruler, ShieldCheck, ShoppingBag, Truck, MessageCircle } from "lucide-react";
import type { Product } from "@/db/schema";
import { useStore } from "./store-provider";
import { Dialog } from "./dialog";

export function SizeTable() {
  return <><p className="muted">Find your fit using your body chest measurement. All measurements are in centimeters.</p><div className="size-table-wrap"><table className="size-table"><thead><tr><th>Size</th><th>Chest</th><th>Waist</th><th>Fit</th></tr></thead><tbody>{[["S", "88–94", "74–80", "Small"], ["M", "95–101", "81–87", "Medium"], ["L", "102–108", "88–94", "Large"], ["XL", "109–115", "95–101", "Extra large"], ["XXL", "116–122", "102–108", "2X large"]].map((row) => <tr key={row[0]}>{row.map((cell) => <td key={cell}>{cell}</td>)}</tr>)}</tbody></table></div><p className="small muted">A general fit guide for our sample collection. Between sizes? Choose the larger size for a more relaxed fit. Our team can confirm piece-specific measurements before you purchase.</p><a className="text-link" href="https://wa.me/923706949224?text=Hi%20AUREV%2C%20I%27d%20like%20some%20help%20finding%20my%20size." target="_blank" rel="noreferrer">Ask us about your fit <ArrowUpRight size={16} /></a></>;
}

export function ProductDetail({ product }: { product: Product }) {
  const [size, setSize] = useState("");
  const [colorName, setColorName] = useState(product.colors[0].name);
  const [quantity, setQuantity] = useState(1);
  const [sizeGuide, setSizeGuide] = useState(false);
  const [error, setError] = useState("");
  const [zoomed, setZoomed] = useState(false);
  const { addItem, wishlist, toggleWishlist } = useStore();
  const router = useRouter();
  const color = product.colors.find((item) => item.name === colorName)!;
  const saved = wishlist.includes(product.id);
  function choose(purchase: boolean) {
    if (!size) { setError("Choose your size to make this piece yours."); document.getElementById("size-options")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    setError(""); addItem(product, size, colorName, quantity, !purchase);
    if (purchase) router.push("/checkout");
  }
  return <>
    <div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={12} /><Link href="/collections">The collection</Link><ChevronRight size={12} /><span>{product.name}</span></div>
    <div className="product-detail-grid">
      <div className="product-gallery"><div className="detail-image-stage"><span className="product-tag">{product.tag || "THE EVERYDAY ICON"}</span><button className={`wishlist-button ${saved ? "is-saved" : ""}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? "Remove from saved pieces" : "Save this piece"} aria-pressed={saved}><Heart size={20} fill={saved ? "currentColor" : "none"} strokeWidth={1.3} /></button><button className={`detail-zoom-button ${zoomed ? "zoomed" : ""}`} onClick={() => setZoomed(!zoomed)} aria-label={zoomed ? "Zoom out of product image" : "Zoom in on product image"}><img src={color.image || product.image} alt={`${product.name} in ${colorName}`} width={900} height={1100} fetchPriority="high" /></button><span className="detail-image-wordmark">AUREV</span><span className="image-zoom-hint">{zoomed ? "CLICK TO ZOOM OUT" : "THE DETAILS MAKE THE DIFFERENCE · CLICK TO ZOOM"}</span></div><div className="gallery-caption"><span>01 / 01</span><span>CRAFTED TO STAND APART.</span><span>{colorName}</span></div></div>
      <div className="product-information"><p className="eyebrow">THE AUREV SIGNATURE EDIT / {product.category.toUpperCase()}</p><h1>{product.name}</h1><p className="product-description">{product.description}</p><span className="availability"><span className="gold-dot" /> AVAILABLE TO REQUEST</span>
        <div className="product-options"><fieldset className="color-options"><legend>Color <span>— {colorName}</span></legend><div>{product.colors.map((option) => <button className={`color-option ${option.name === colorName ? "selected" : ""}`} style={{ "--swatch": option.hex } as React.CSSProperties} onClick={() => setColorName(option.name)} key={option.name} aria-label={option.name} aria-pressed={option.name === colorName}>{option.name === colorName && <Check size={14} />}</button>)}</div></fieldset>
          <div id="size-options" className="size-options"><div className="option-heading"><span>Size <span>{size ? `— ${size}` : "— Select your fit"}</span></span><button className="text-link" onClick={() => setSizeGuide(true)}><Ruler size={14} /> Size guide</button></div><div className="size-buttons">{product.sizes.map((option) => <button key={option} className={`${size === option ? "selected" : ""} ${error ? "size-error" : ""}`} onClick={() => { setSize(option); setError(""); }} aria-pressed={size === option}>{option}</button>)}</div><p className="selection-error" role="alert">{error}</p></div>
          <div className="purchase-actions"><div className="quantity-control detail-quantity"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label="Decrease quantity"><Minus size={15} /></button><span>{quantity}</span><button onClick={() => setQuantity(Math.min(10, quantity + 1))} disabled={quantity >= 10} aria-label="Increase quantity"><Plus size={15} /></button></div><button className="button button-gold add-to-bag" onClick={() => choose(false)}><ShoppingBag size={17} /> Add to bag <ArrowRight size={17} /></button></div>
          <button className="button button-outline full-width" onClick={() => choose(true)}>Apply for purchase <ArrowUpRight size={17} /></button>
          <div className="product-assurance"><span><Truck size={16} /> Nationwide delivery</span><span><ShieldCheck size={16} /> Cash on delivery</span></div>
        </div>
        <div className="personal-service"><MessageCircle size={21} strokeWidth={1.3} /><div><strong>A personal touch, from us to you.</strong><p>Apply for your pieces. Our team will confirm availability and purchase details on WhatsApp.</p></div></div>
        <div className="product-accordions"><details open><summary>The finer details <Plus size={16} /></summary><ul>{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></details><details><summary>Delivery & care <Plus size={16} /></summary><p>We deliver across Pakistan. Dispatch timing is confirmed with your request. Follow the care label on your garment, and contact us if you need a hand choosing the right fit.</p><Link className="text-link" href="/info/delivery">Delivery & returns <ArrowUpRight size={13} /></Link></details></div>
      </div>
    </div>
    <Dialog title="A good fit changes everything." open={sizeGuide} onClose={() => setSizeGuide(false)} className="size-guide-dialog"><SizeTable /></Dialog>
  </>;
}
