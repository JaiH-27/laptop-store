import type { Product } from "./validate";

export type BrandCount = { brand: string; count: number };

// counts how many laptops of each brand are in stock
export function countByBrand(products: Product[]): BrandCount[] {
  const counts: Record<string, number> = {};

  for (const p of products) {
    counts[p.brand] = (counts[p.brand] || 0) + 1;
  }

  return Object.keys(counts)
    .sort()
    .map((brand) => ({ brand, count: counts[brand] }));
}
