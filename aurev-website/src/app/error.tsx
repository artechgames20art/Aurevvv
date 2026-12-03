"use client";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { SiteHeader } from "@/components/site-chrome";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <><SiteHeader /><main className="page-container" id="main-content"><div className="empty-state error-page"><p className="eyebrow">LET’S TRY THAT AGAIN.</p><h1>A brief pause. Not the end of the story.</h1><p>We couldn’t load this page right now. Your saved bag is still here. Try again in a moment, or reach our team on WhatsApp.</p><button className="button button-gold" onClick={reset}><RotateCcw size={17} /> Try again</button><Link href="/" className="text-link">Return to AUREV</Link></div></main></>;
}
