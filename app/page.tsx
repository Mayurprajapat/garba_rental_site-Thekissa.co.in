import { useState } from "react";
import SwipeNav from "@/components/SwipeNav";
import FilterBar from "@/components/FilterBar";
import ProductGrid from "@/components/ProductGrid";

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<"men" | "women">("men");

  return (
    <div className="min-h-screen bg-gray-50">
      <SwipeNav value={selectedCategory} onChange={setSelectedCategory} />
      <FilterBar />
      <ProductGrid category={selectedCategory} priceRange={{ min: 0, max: 200 }} />
    </div>
  );
}