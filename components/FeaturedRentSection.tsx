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

function getRentStatus(product: Product) {
  if (product.rent3 === 0) return "Not for Rent";
  return "For Rent";
}

export default function FeaturedRentSection({ products }: FeaturedRentSectionProps) {
  const [showNewOnly, setShowNewOnly] = useState(true);

  const filteredProducts = showNewOnly
    ? products.filter((p) => p.isNew && p.rent3 === 999)
    : products.filter((p) => p.rent3 === 999);

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="border-b border-gray-200 pb-6 mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            {"Rent "}{" "}
          </h2>
          <p className="text-lg text-gray-600">
            Browse our elegant collection of dresses available for rent
          </p>
        </div>

        {/* Filter toggle */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setShowNewOnly(true)}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              showNewOnly ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"
            } transition-colors ${!showNewOnly ? "hidden" : ""}`}
          >
            Fresh Collection
          </button>
          <button
            onClick={() => setShowNewOnly(false)}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              showNewOnly ? "text-gray-600 hover:bg-gray-100" : "bg-indigo-600 text-white"
            } transition-colors ${showNewOnly ? "hidden" : ""}`}
          >
            All Available
          </button>
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="min-h-screen flex items-center justify-center text-gray-500">
              {showNewOnly ? (
                <p>No fresh dresses currently available for rent.</p>
              ) : (
                <p>No dresses currently available for rent.</p>
              )}
            </div>
          ) : (
            <div>
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="relative h-48 w-full">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    )
                    <span
                      className="absolute top-3 left-3 bg-indigo-600 text-white text-xs rounded px-2 py-1"
                    >
                      For Rent
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 truncate">
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-500 {product.category}">
                      {product.category}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-lg font-bold text-indigo-600">
                        {product.price}₹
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