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
  products?: Product[];
}

function getRentStatus(product: Product) {
  if (product.rent3 === 0) return "Not for Rent";
  return "For Rent";
}

// Category mapping: category name -> filter key
const CATEGORY_FILTERS: Record<string, string> = {
  "top-wear": "top",
  "bottom-wear": "bottom",
  "party-wear": "party",
};

function matchesCategory(product: Product, filterKey: string): boolean {
  if (filterKey === "all") return true;
  const categoryLower = product.category.toLowerCase();
  if (filterKey === "top") return categoryLower.includes("top") || categoryLower.includes("blouse");
  if (filterKey === "bottom") return categoryLower.includes("bottom") || categoryLower.includes("skirt") || categoryLower.includes("palazzo");
  if (filterKey === "party") return categoryLower.includes("party") || categoryLower.includes("festival") || categoryLower.includes("celebration");
  return true;
}

export default function FeaturedRentSection({
  products: propsProducts,
}: FeaturedRentSectionProps) {
  const products = propsProducts || [];
  const [showNewOnly, setShowNewOnly] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState("all");

  // Available filters: all, top, bottom, party
  const filterNames: Record<string, string> = {
    all: "All Available",
    top: "Top Wear",
    bottom: "Bottom Wear",
    party: "Party Wear",
  };

  function getFilteredProducts() {
    const availableProducts = products.filter(
      (p) => p.rent3 === 999
    );

    // Apply category filter
    let filtered = availableProducts.filter((p) => matchesCategory(p, selectedFilter));

    // Apply new-only filter if needed
    if (showNewOnly) {
      filtered = filtered.filter((p) => p.isNew);
    }

    return filtered;
  }

  const filteredProducts = getFilteredProducts();

  // Build product class name using string concatenation
  function getProductClassName(product: Product) {
    const base = "bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300";
    const border = product.rent3 === 0 ? "border-red-500" : "border-indigo-500";
    return base + " " + border;
  }

  // Build status badge
  function getStatusBadge(product: Product) {
    const status = getRentStatus(product);
    const bg = product.rent3 === 0 ? "bg-red-500" : "bg-indigo-500";
    const color = product.rent3 === 0 ? "text-white" : "text-indigo-600";
    return { status, bg, color };
  }

  // Render category filter buttons
  function renderCategoryFilters() {
    const filterKeys = ["all", "top", "bottom", "party"];
    return (
      <div className="grid grid-cols-4 gap-2 mb-8">
        {filterKeys.map((key) => {
          const isSelected = selectedFilter === key;
          const displayName = filterNames[key];
          const baseClasses = "px-3 py-1.5 rounded-md text-xs font-medium transition-colors";
          const textClass = isSelected ? "bg-indigo-600 text-white" : "text-gray-500 hover:bg-gray-100";

          return React.createElement(
            "button",
            {
              key: key,
              onClick: () => setSelectedFilter(key),
              className: `${baseClasses} ${textClass}`,
            },
            displayName
          );
        })}
      </div>
    );
  }

  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="border-b border-gray-200 pb-6 mb-8">
          <h2 className="text-3xl font-bold text-gray-900">
            Rent
          </h2>
          <p className="text-lg text-gray-600">
            Browse our elegant collection of dresses available for rent
          </p>
        </div>

        {/* Category filters */}
        {renderCategoryFilters()}

        {/* Products grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="min-h-screen flex items-center justify-center text-gray-500">
              <p>No dresses currently available for rent.</p>
            </div>
          ) : (
            <div>
              {filteredProducts.map((product) => {
                const statusInfo = getStatusBadge(product);
                const showThisProduct = showNewOnly
                  ? product.isNew
                  : true;
                if (!showThisProduct) return null;

                return (
                  <div
                    key={product.id}
                    className={getProductClassName(product)}
                  >
                    <div className="relative h-48 w-full">
                      <img
                        src={product.img}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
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
                      <p className="text-sm text-gray-500">
                        {product.category}
                      </p>
                      <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-lg font-bold text-indigo-600">
                          {product.price}₹
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}