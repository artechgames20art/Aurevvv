import { db } from "@/db";
import { products } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { catalog } from "./catalog";

export async function getProducts() {
  try {
    let results = await db.select().from(products).orderBy(asc(products.sortOrder));
    if (!results.length) {
      await db.insert(products).values(catalog).onConflictDoNothing();
      results = await db.select().from(products).orderBy(asc(products.sortOrder));
    }
    return results;
  } catch (error) {
    console.error("Catalog database unavailable; showing curated catalog.", error instanceof Error ? error.message : "Unknown error");
    return catalog;
  }
}

export async function getProduct(id: string) {
  const all = await getProducts();
  return all.find((product) => product.id === id);
}

export async function getOrderableProducts() {
  try {
    await db.insert(products).values(catalog).onConflictDoNothing();
    return await db.select().from(products).orderBy(asc(products.sortOrder));
  } catch (error) {
    console.error("Catalog database unavailable; validating against the curated catalog.", error instanceof Error ? error.message : "Unknown error");
    return catalog;
  }
}
