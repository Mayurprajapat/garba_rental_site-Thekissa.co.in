"use client";

import { useState } from "react";

export default function FilterBar({ priceRange, onPriceChange }: {
  priceRange: { min: number; max: number };
  onPriceChange: (newRange: { min: number; max: number }) => void;
}) {
  return (
    <div className="bg-slate2 rounded-2xl border-white-15 p-4 mb-8">
      <div className="flex justify-between items-center mb-4">
        <span className="text-off-70 text-sm font-medium">Price</span>
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={() => onPriceChange((prev) => prev.filter((x) => x !== "#c4ff00"))}
          className={`h-8 w-8 rounded-full pill-button flex items-center justify-center text-noir hover:bg-noir/80 transition-colors">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
          </button>
        </button>
      </div>
    </div>
  );
}