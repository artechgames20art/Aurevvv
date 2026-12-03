"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Banknote, Check, ChevronRight, CreditCard, LoaderCircle, LockKeyhole, MessageCircle, ShoppingBag, Truck } from "lucide-react";
import { useStore } from "./store-provider";

export function CheckoutForm() {
  const { cart, count, ready, clearCart, setCartOpen } = useStore();
  const [payment, setPayment] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const requestKey = useRef("");
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true; setLoading(true); setError("");
    const form = new FormData(event.currentTarget);
    const items = cart.map(({ productId, size, color, quantity }) => ({ productId, size, color, quantity }));
    const signature = JSON.stringify(items);
    if (!requestKey.current) {
      try {
        const previous = JSON.parse(sessionStorage.getItem("aurev-request") || "null");
        requestKey.current = previous?.signature === signature ? previous.key : crypto.randomUUID();
        sessionStorage.setItem("aurev-request", JSON.stringify({ signature, key: requestKey.current }));
      } catch { requestKey.current = crypto.randomUUID(); }
    }
    const whatsappWindow = window.open("about:blank", "_blank");
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      whatsappWindow.document.title = "Preparing your AUREV receipt";
      whatsappWindow.document.body.textContent = "AUREV FASHION — Preparing your receipt. Please wait a moment…";
      Object.assign(whatsappWindow.document.body.style, { background: "#10100e", color: "#dec68e", fontFamily: "sans-serif", padding: "48px", lineHeight: "1.8" });
    }
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ requestKey: requestKey.current, customerName: form.get("customerName"), phone: form.get("phone"), email: form.get("email"), address: form.get("address"), city: form.get("city"), postalCode: form.get("postalCode"), country: form.get("country"), notes: form.get("notes"), paymentMethod: payment, consent: form.get("consent") === "on", items }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Please try again.");
      // Without a server database the receipt lives on this device only.
      if (result.order) { try { localStorage.setItem(`aurev-receipt-${result.id}`, JSON.stringify(result.order)); } catch { /* The WhatsApp copy is the durable one. */ } }
      if (result.notificationStatus === "queued") whatsappWindow?.close();
      else if (whatsappWindow) whatsappWindow.location.href = result.whatsappUrl;
      try { sessionStorage.removeItem("aurev-request"); } catch { /* Storage is optional. */ }
      router.push(`/receipt/${result.id}`);
      clearCart();
    } catch (error) {
      whatsappWindow?.close();
      setError(error instanceof Error ? error.message : "Something went wrong. Your bag is safe—please try again.");
      setLoading(false); submitting.current = false;
    }
  }

  if (!ready) return <div className="loading-state"><LoaderCircle className="spin" size={28} /><p>Preparing your selection…</p></div>;
  if (!cart.length && !loading) return <div className="empty-state checkout-empty"><ShoppingBag size={48} strokeWidth={1} /><p className="eyebrow">SOMETHING EXCEPTIONAL AWAITS</p><h1>Your bag is a blank canvas.</h1><p>Find a piece you love, choose your fit, and make it yours.</p><Link href="/collections" className="button button-gold">Explore the collection <ArrowRight size={18} /></Link></div>;

  return <>
    <div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={12} /><button onClick={() => setCartOpen(true)}>Your bag</button><ChevronRight size={12} /><span>Apply for purchase</span></div>
    <div className="page-heading checkout-heading"><p className="eyebrow">ONE STEP CLOSER TO YOUR SIGNATURE</p><h1>Make it <span>yours.</span></h1><p>A few details. A personal confirmation. Something exceptional.</p></div>
    <div className="checkout-layout"><form className="checkout-form" onSubmit={submit}>
      <section className="form-section"><h2><span>01</span> Your details</h2><div className="form-grid"><label>Full name <span>*</span><input name="customerName" autoComplete="name" placeholder="Your full name" minLength={2} maxLength={100} required /></label><label>WhatsApp / phone number <span>*</span><input name="phone" type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" minLength={10} maxLength={20} inputMode="tel" required /></label><label className="span-two">Email address <span className="optional">(optional)</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} /></label></div></section>
      <section className="form-section"><h2><span>02</span> Where should it go?</h2><div className="form-grid"><label className="span-two">Delivery address <span>*</span><input name="address" autoComplete="street-address" placeholder="House / apartment, street, and area" minLength={8} maxLength={400} required /></label><label>City <span>*</span><input name="city" autoComplete="address-level2" placeholder="Your city" minLength={2} maxLength={100} required /></label><label>Postal code <span className="optional">(optional)</span><input name="postalCode" autoComplete="postal-code" placeholder="e.g. 54000" maxLength={12} /></label><label>Country / region <span>*</span><input name="country" autoComplete="country-name" defaultValue="Pakistan" minLength={2} maxLength={60} required /></label><label className="span-two">Anything we should know? <span className="optional">(optional)</span><textarea name="notes" placeholder="Delivery instructions or a note for our team…" rows={3} maxLength={600} /></label></div></section>
      <section className="form-section payment-section"><h2><span>03</span> Your payment preference</h2><label className={`payment-option ${payment === "cod" ? "selected" : ""}`}><input type="radio" name="payment" value="cod" checked={payment === "cod"} onChange={() => setPayment("cod")} /><span className="custom-radio">{payment === "cod" && <span />}</span><Banknote size={24} strokeWidth={1.3} /><span><strong>Cash on Delivery</strong><small>Pay when your pieces arrive at your door.</small></span><Truck size={19} className="payment-end-icon" /></label><label className={`payment-option ${payment === "advance" ? "selected" : ""}`}><input type="radio" name="payment" value="advance" checked={payment === "advance"} onChange={() => setPayment("advance")} /><span className="custom-radio">{payment === "advance" && <span />}</span><CreditCard size={23} strokeWidth={1.3} /><span><strong>Advance payment</strong><small>Receive verified payment instructions from our team.</small></span></label>{payment === "advance" && <div className="payment-notice"><LockKeyhole size={17} /><p>No payment is taken on this website. Please wait for our team to confirm availability and share verified payment details on WhatsApp before transferring.</p></div>}</section>
      <label className="consent-label"><input name="consent" type="checkbox" required /><span>I agree to share my order and delivery details with AUREV on WhatsApp, and have read the <Link href="/info/privacy" target="_blank">privacy policy</Link>.</span></label>
      <div className="checkout-explainer"><MessageCircle size={19} /><p>We’ll save your request and prepare your WhatsApp receipt. If WhatsApp opens, tap <strong>Send</strong> to share it with our team at <strong>+92 370 6949224</strong>.</p></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button type="submit" className="button button-gold full-width confirm-button" disabled={loading}>{loading ? <><LoaderCircle size={19} className="spin" /> Preparing your receipt…</> : <>Confirm purchase request <ArrowRight size={18} /></>}</button><p className="checkout-disclaimer">This is a purchase request, not a payment confirmation. Our team will confirm the final details with you.</p>
    </form><aside className="order-summary"><div className="order-summary-heading"><h2>Your selection <span>({count})</span></h2><button className="text-link" onClick={() => setCartOpen(true)}>Edit bag</button></div><div className="summary-items">{cart.map((item) => <div className="summary-item" key={item.key}><img src={item.image} alt={item.name} width={90} height={110} /><div><strong>{item.name}</strong><p>{item.color}</p><p>Size {item.size} <span>·</span> Qty {item.quantity}</p></div><Check size={15} /></div>)}</div><div className="summary-totals"><span>Carefully selected</span><strong>{count} {count === 1 ? "piece" : "pieces"}</strong></div><div className="summary-note"><ShieldIcon /><p>Thoughtfully made.<br />Personally confirmed.</p></div><Link href="/collections" className="continue-link"><ArrowLeft size={14} /> Keep exploring</Link></aside></div>
  </>;
}
function ShieldIcon() { return <LockKeyhole size={25} strokeWidth={1.3} />; }
