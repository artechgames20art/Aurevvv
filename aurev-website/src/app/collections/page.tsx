import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site-chrome";
import { Collection } from "@/components/collection";
import { getProducts } from "@/lib/products";

export const metadata = { title: "The Collection" };
export const dynamic = "force-dynamic";
export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ category?: string; edit?: string; saved?: string }> }) {
  const params = await searchParams;
  let products = await getProducts();
  const savedOnly = params.saved === "1";
  if (params.edit === "winter") products = products.filter((product) => product.category !== "T-Shirts");
  if (params.edit === "casual") products = products.filter((product) => product.category !== "Jackets");
  const titles: Record<string, string> = { men: "The men’s", women: "The women’s", casual: "The casual", winter: "The winter" };
  const title = savedOnly ? "Your personal" : params.edit && titles[params.edit] ? titles[params.edit] : "The";
  return <><SiteHeader /><main className="page-container" id="main-content"><div className="breadcrumbs"><Link href="/">Home</Link><ChevronRight size={12} /><span>{savedOnly ? "Saved pieces" : "The collection"}</span></div><div className="page-heading"><p className="eyebrow">{savedOnly ? "GOOD TASTE, KEPT CLOSE." : "CONSIDERED ESSENTIALS. DISTINCTIVE BY DESIGN."}</p><h1>{title} <span>{savedOnly || params.edit ? "edit." : "collection."}</span></h1><p>{savedOnly ? "A little collection of the pieces that caught your eye." : "Defining layers. Effortless staples. Find the pieces that feel like you."}</p></div><Collection key={`${params.category || "all"}-${params.edit || "all"}-${params.saved || "0"}`} products={products} initialCategory={params.category} savedOnly={savedOnly} /></main></>;
}
