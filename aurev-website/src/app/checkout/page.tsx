import { SiteHeader } from "@/components/site-chrome";
import { CheckoutForm } from "@/components/checkout-form";
export const metadata = { title: "Make It Yours", robots: { index: false, follow: false } };
export default function CheckoutPage() {
  return <><SiteHeader /><main className="page-container" id="main-content"><CheckoutForm /></main></>;
}
