"use client";

import { useState } from "react";
import ProductCard from "./ProductCard";

type Category = "men" | "women";

const mockProducts: Array<{
  id: string;
  name: string;
  price: number;
  color: string;
  image: string;
}> = [
  {
    id: "1",
    name: "Men's Formal Shirt",
    price: 59,
    color: "#e53935",
    image: "https://placehold.co/400x600/fff/1e40af?text=Shirt",
  },
  {
    id: "2",
    name: "Women's Summer Dress",
    price: 89,
    color: "#81d4fa",
    image: "https://placehold.co/400x600/fff/81d4fa?text=Dress",
  },
  // Add more mock products as needed
];

export default function ProductGrid({ category, priceRange }: { category: Category; priceRange: { min: number; max: number } }) {
  const filtered = mockProducts.filter((p) => {
    const priceOk = p.price >= priceRange.min && p.price <= priceRange.max;
    const catOk = category === "men" ? p.id.startsWith("1") || p.id.startsWith("3") : p.id.startsWith("2") || p.id.startsWith("4");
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