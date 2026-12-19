"use client";

import { useState, useEffect } from "react";
import { useProducts } from "@/lib/ProductsContext";
import SwipeNav from "@/components/SwipeNav";
import FilterBar from "@/components/FilterBar";
import ProductGrid from "@/components/ProductGrid";
import ProductCard from "@/components/ProductCard";

export default function HomePage() {
  const { products: PRODUCTS, loading } = useProducts();
  const [selectedCategory, setSelectedCategory] = useState<"men" | "women">("men");

  useEffect(() => {
    // Force re-render when products sync from cloud
  }, []);

  const renderedProducts = loading ? [] : PRODUCTS;

  return (
    <div className="min-h-screen bg-noir">
      {/* Marquee section at top */}
      <div className="border-b border-white-15 pb-6">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 overflow-x-auto pb-4">
          <span className="text-lime text-[12px] uppercase tracking-[0.25em]">(Studio / 01)</span>
          <marquee
            className="flex gap-8 text-lime font-display text-lg whitespace-nowrap"
            direction="left"
            scrollamount="5"
            style="color: #c4ff00"
          >
            <Link href="/" className="text-linoir hover:text-off transition-colors">
              Collections
            </Link>
            <span>✦</span>
            <Link href="/wardrobe" className="text-lime hover:text-off transition-colors">
              Wardrobe
            </Link>
            <span>✦</span>
            <Link href="/login" className="text-lime hover:text-off transition-colors">
              Login
            </Link>
          </marquee>
          <span className="text-lime text-[12px] uppercase tracking-[0.25em]">(Studio / 02)</span>
        </div>
      </div>

      {/* Hero section */}
      <section className="relative pb-12">
        <div className="grain::before" />
        <div className="hero-glow" />

        <div className="max-w-7xl mx-auto px-4 pb-12">
          <div className="text-center">
            <h1 className="text-display-[clamp(4rem,20vw,8rem)] font-none leading-[0.86] tracking-tight mb-6">
              <span className="text-lime">Elevate Your</span>
              <span className="font-display">Style</span>
            </h1>
            <p className="text-off-80 text-lg max-w-2xl mx-auto mb-12">
              Discover handcrafted garments that blend traditional elegance with modern
              sophistication. Each piece tells a story of craftsmanship and care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button className="pill-button">
                Browse Collection
              </button>
              <button className="border-lime-500 text-lime rounded-full w-10 h-10 flex items-center justify-center hover:bg-noir transition-colors">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M12 4.5C7 4.5 2.73 8.37 1.39 12.18l1.75 5.15c.36 1.06.96 1.84 1.8 2.29 0 0 1 0 1 0l1.68-4.96c.84.45 1.81.71 2.8.74 2.19-1.17 3.24-2.8 3.55-5.09-0.45-3.18-2.35-5.15-5.2-4.95-2.86 0.5-5.57 1.27-7.53 2.47L12 4.5z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features/Work section */}
      <section className="py-24 border-y border-white-15">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div>
              <h2 className="text-display-[clamp(2.5rem,6vw,4rem)] font-none leading-[0.86] tracking-tight text-lime mb-4">
                New Arrivals
                <span className="text-off">(Studio / 01)</span>
              </h2>
              <p className="text-off-70 text-base leading-relaxed">
                Latest collections handpicked for the modern connoisseur.
              </p>
            </div>
            <div>
              <h2 className="text-display-[clamp(2.5rem,6vw,4rem)] font-none leading-[0.86] tracking-tight text-lime mb-4">
                Exclusive Designs
                <span className="text-off">(Studio / 02)</span>
              </h2>
              <p className="text-off-70 text-base leading-relaxed">
                Unique pieces that stand out from the crowd.
              </p>
            </div>
            <div>
              <h2 className="text-display-[clamp(2.5rem,6vw,4rem)] font-none leading-[0.86] tracking-tight text-lime mb-4">
                Premium Quality
                <span className="text-off">(Studio / 03)</span>
              </h2>
              <p className="text-off-70 text-base leading-relaxed">
                Finest materials and meticulous attention to detail.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Products grid */}
      <section className="py-24 bg-coal">
        <div className="max-w-7xl mx-auto px-4">
          <SwipeNav value={selectedCategory} onChange={setSelectedCategory} />
          <FilterBar />
          <ProductGrid
            category={selectedCategory}
            priceRange={{ min: 0, max: 200 }}
            products={renderedProducts}
          />
        </div>
      </section>

      {/* CTA section */}
      <section className="py-24 border-y border-white-15">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-display-[clamp(3rem,8vw,5rem)] font-none leading-[0.86] tracking-tight text-lime mb-6">
            Elevate Your Wardrobe
          </p>
          <p className="text-off-80 text-lg max-w-2xl mx-auto mb-12">
            Join thousands of satisfied customers who've found their perfect style at
            Garba Rentals.
          </p>
          <button className="pill-button text-lg px-8 py-3">
            Start Renting
          </button>
        </div>
      </section>
    </div>
  );
}