import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/site-chrome";
import { ProductDetail } from "@/components/product-detail";
import { ProductCard } from "@/components/collection";
import { getProduct, getProducts } from "@/lib/products";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  return { title: product?.name || "Piece not found", description: product?.description };
}
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = (await getProducts()).filter((item) => item.id !== product.id).slice(0, 3);
  return <><SiteHeader /><main className="page-container" id="main-content"><ProductDetail key={product.id} product={product} /><section className="related-section"><div className="section-heading"><div><p className="eyebrow">GOOD COMPANY FOR GOOD TASTE.</p><h2>Complete your <span>rotation.</span></h2></div><Link className="text-link" href="/collections">All pieces <ArrowUpRight size={15} /></Link></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} />)}</div></section></main></>;
}
