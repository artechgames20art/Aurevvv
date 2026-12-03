import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-chrome";
export default function NotFound() {
  return <><SiteHeader /><main className="page-container" id="main-content"><div className="empty-state error-page"><p className="eyebrow">404 / A LITTLE OFF THE BEATEN PATH</p><h1>This piece of the story is missing.</h1><p>The page may have moved, or the piece is no longer in the current edit. There is still something exceptional waiting for you.</p><Link href="/collections" className="button button-gold">Back to the collection <ArrowRight size={17} /></Link></div></main></>;
}
