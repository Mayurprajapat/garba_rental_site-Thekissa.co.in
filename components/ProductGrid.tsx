"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";

type Category = "men" | "women";

export interface ProductGridProps {
  category: Category;
  priceRange: { min: number; max: number };
  products: any[];
}

export default function ProductGrid({ category, priceRange, products }: ProductGridProps) {
  const filtered = products.filter((p) => {
    const priceOk = (p.rent1 ?? p.price ?? 0) >= priceRange.min && (p.rent1 ?? p.price ?? 0) <= priceRange.max;
    const catOk = category === "men" ? (p.category ?? '').toLowerCase().startsWith("men") : (p.category ?? '').toLowerCase().startsWith("women");
    return catOk && priceOk;
  });

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {filtered.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}