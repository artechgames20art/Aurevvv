import type { Metadata } from "next";
import type { ReactNode } from "react";
import { StoreProvider } from "@/components/store-provider";
import { Announcement, Footer } from "@/components/site-chrome";
import { StoreOverlays } from "@/components/store-overlays";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AUREV Fashion — Style that speaks before you do.", template: "%s | AUREV Fashion" },
  description: "Premium layers. Considered essentials. Discover the AUREV Fashion collection and find your next signature. Delivery across Pakistan.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><StoreProvider><a className="skip-link" href="#main-content">Skip to content</a><Announcement />{children}<Footer /><StoreOverlays /></StoreProvider></body></html>;
}
