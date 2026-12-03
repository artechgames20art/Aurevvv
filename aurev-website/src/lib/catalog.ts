import type { Product } from "@/db/schema";

const sizes = ["S", "M", "L", "XL", "XXL"];
export const catalog: Product[] = [
  {
    id: "signature-varsity-jacket", name: "The Signature Varsity", category: "Jackets",
    description: "An icon, reimagined. Our signature varsity brings together a richly textured wool-blend body, supple leather-look sleeves and our unmistakable A insignia. Made for the ones who never blend in.",
    image: "/images/varsity.webp", tag: "BESTSELLER",
    colors: [{ name: "Midnight Black", hex: "#282727" }], sizes,
    details: ["Premium wool-blend body", "Leather-look sleeves with a soft lining", "Embroidered AUREV varsity insignia", "Signature striped ribbed collar and cuffs", "Snap-button front and two welt pockets", "Relaxed, unisex fit · Dry clean recommended"], sortOrder: 1,
  },
  {
    id: "essential-oversized-hoodie", name: "Essential Oversized Hoodie", category: "Hoodies",
    description: "Your everyday, elevated. Cut from substantial brushed cotton with an effortlessly oversized shape, this is the layer you will reach for long after the season ends.",
    image: "/images/hoodie.webp", tag: "NEW ARRIVAL",
    colors: [{ name: "Desert Sand", hex: "#c8b69a" }, { name: "Jet Black", hex: "#29292b", image: "/images/hoodie-black.webp" }], sizes,
    details: ["Heavyweight brushed cotton blend", "Generous double-layer hood", "Subtle tonal chest embroidery", "Dropped shoulders and kangaroo pocket", "Oversized, unisex fit", "Cold gentle wash · Do not tumble dry"], sortOrder: 2,
  },
  {
    id: "aurev-classic-tee", name: "AUREV Classic Tee", category: "T-Shirts",
    description: "Considered simplicity. A clean, boxy silhouette in heavyweight cotton, finished with a quiet AUREV signature. The foundation of a wardrobe that speaks for itself.",
    image: "/images/tee.webp", tag: null,
    colors: [{ name: "Warm Ivory", hex: "#e8e2d5" }, { name: "Graphite", hex: "#414144", image: "/images/tee-black.webp" }], sizes,
    details: ["Premium heavyweight cotton", "Structured ribbed crew neckline", "Minimal AUREV chest print", "Boxy silhouette with dropped shoulders", "Relaxed, unisex fit", "Machine wash cold, inside out"], sortOrder: 3,
  },
  {
    id: "urban-bomber-jacket", name: "The Urban Bomber", category: "Jackets",
    description: "Built for the city. A timeless flight-jacket silhouette in understated olive, with a satin-finish shell and considered utility details. Distinctive without saying a word.",
    image: "/images/bomber.webp", tag: "LIMITED EDITION",
    colors: [{ name: "Military Olive", hex: "#62674d" }, { name: "Onyx", hex: "#29292b", image: "/images/bomber-black.webp" }], sizes,
    details: ["Smooth, premium nylon outer shell", "Lightweight padded lining", "Ribbed collar, cuffs and hem", "Silver-tone hardware", "Utility sleeve pocket and snap side pockets", "Regular, unisex fit · Gentle cold wash"], sortOrder: 4,
  },
];

export const categories = ["All Pieces", "Jackets", "Hoodies", "T-Shirts"];
export function getCatalogProduct(id: string) { return catalog.find((product) => product.id === id); }
