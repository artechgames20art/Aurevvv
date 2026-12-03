import { getProducts } from "@/lib/products";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = (url.searchParams.get("q") || "").trim().toLowerCase().slice(0, 150);
  const category = url.searchParams.get("category");
  const all = await getProducts();
  const products = all.filter((product) => (!category || product.category === category) && (!query || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query)));
  return Response.json({ products });
}
