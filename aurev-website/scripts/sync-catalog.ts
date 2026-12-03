import "dotenv/config";
import { db, pool } from "@/db";
import { products } from "@/db/schema";
import { catalog } from "@/lib/catalog";

async function main() {
  for (const product of catalog) {
    await db.insert(products).values(product).onConflictDoUpdate({ target: products.id, set: product });
  }
  console.log(`Synced ${catalog.length} approved sample products.`);
}
main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => pool?.end());
