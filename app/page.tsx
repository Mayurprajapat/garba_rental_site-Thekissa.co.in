"use client";

import { useState, useEffect } from "react";
import { useProducts } from "@/lib/ProductsContext";
import SwipeNav from "@/components/SwipeNav";
import FilterBar from "@/components/FilterBar";

export default function HomePage() {
  const { products: PRODUCTS, loading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<"men" | "women">("men");

  useEffect(() => {
    // Force re-render when products sync from cloud
  }, []);

  const renderedProducts = loading ? [] : PRODUCTS;

  return (
    <div className="min-h-screen bg-gray-50">
      <SwipeNav value={selectedCategory} onChange={setSelectedCategory} />
      <FilterBar />
      <ProductGrid
        category={selectedCategory}
        priceRange={{ min: 0, max: 200 }}
        products={renderedProducts}
      />
    </div>
  );
}