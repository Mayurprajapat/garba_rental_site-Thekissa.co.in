"use client";

import { useState } from "react";

interface Product {
  id: string;
  name: string;
  price: number;
  rent3: number;
  rent9: number;
  buy: number;
  category: string;
  img: string;
  isNew: boolean;
}

interface FeaturedRentSectionProps {
  products: Product[];
}

export default function FeaturedRentSection({ products }: FeaturedRentSectionProps) {
  const [showNewOnly, setShowNewOnly] = useState(true);

  const filteredProducts = showNewOnly
    ? products.filter((p) => p.isNew && p.rent3 === 999)
    : products.filter((p) => p.rent3 === 999);

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="border-b border-indigo-200 pb-6 mb-8">
          <h2 className="text-4xl font-bold text-indigo-900 tracking-tight">
            🌟 Available for Rent
          </h2>
          <p className="text-lg text-indigo-600 leading-relaxed">
            Elegant dresses for Garba, weddings & special occasions
          </p>
        </div>

        {/* Filter toggle */}
        <div className="flex items-center gap-4 mb-12">
          <button
            onClick={() => setShowNewOnly(true)}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all duration-200 ${
              showNewOnly ? "bg-indigo-600 text-white" : "border-indigo-500 text-indigo-600 hover:bg-indigo-50"
            }`}
            aria-pressed={showNewOnly}
          >
            Fresh Collection
          </button>
          <button
            onClick={() => setShowNewOnly(false)}
            className={`flex-1 rounded-xl py-2.5 text-sm font-medium transition-all duration-200 ${
              showNewOnly ? "text-indigo-600 hover:bg-indigo-50" : "bg-indigo-600 text-white"
            }`}
            aria-pressed={!showNewOnly}
          >
            All Available
          </button>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="min-h-screen flex flex-col items-center justify-center py-12">
              <div className="w-16 h-16 rounded-3xl bg-indigo-100 flex items-center justify-center mb-4">
                <svg className="w-8 h-8 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h2a2 2 0 00-2-2v-4m0 0H7a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4m6 4l-2.286-6.857a2 2 0 00-3.429-1H5m6 4V9a2 2 0 00-2-2H9m7 4V5a2 2 0 00-2-2H9m7 4h-2.586a2 2 0 01-1.414-1l-.58-.58a2 2 0 011.414-1.414L16 6.414M14 6.414l1.414-1.411a2 2 0 011.414 1.414l-1.414 1.414" />
                </svg>
              </div>
              <h3 className="text-xl font-medium text-indigo-600 mb-2">No dresses available</h3>
              <p className="text-indigo-400 text-sm">Try the "All Available" filter or check back later.</p>
            </div>
          ) : (
            <div>
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-3xl overflow-hidden hover:shadow-xl transition-shadow duration-500 transform hover:-translate-y-1 border border-indigo-100"
                >
                  <div className="relative h-64 w-full">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    )
                    <span
                      className="absolute top-4 left-4 bg-indigo-600 text-white text-xs rounded px-2.5 py-1"
                    >
                      📍 For Rent
                    </span>
                  </div>
                  <div className="p-6">
                    <h3 className="font-medium text-indigo-900 truncate line-clamp-2 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-sm text-indigo-500 mb-4">
                      {product.category}
                    </p>
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-indigo-600">
                        {product.price}₹
                      </span>
                      <span className="text-sm text-indigo-400">
                        {product.rent3 === 999 ? "Available" : "Not for Rent"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}