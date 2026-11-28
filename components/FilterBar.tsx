"use client";

import { useState } from "react";

export default function FilterBar({ priceRange, onPriceChange }: {
  priceRange: { min: number; max: number };
  onPriceChange: (newRange: { min: number; max: number }) => void;
}) {
  const colors = ["#e53935", "#81d4fa", "#43a047", "#ff7043", "#9c27b0"];

  return (
    <div className="bg-white shadow rounded-lg p-4 mb-6">
      <div className="flex justify-between items-center mb-4">
        <span className="text-sm font-medium">Price</span>
        <div className="flex items-center space-x-2">
          <input
            type="number"
            placeholder="Min"
            value={priceRange.min}
            onChange={(e) => onPriceChange({ min: Number(e.target.value), max: priceRange.max })}
            className="border rounded p-1 focus:outline-none"
          />
          <span>to</span>
          <input
            type="number"
            placeholder="Max"
            value={priceRange.max}
            onChange={(e) => onPriceChange({ min: priceRange.min, max: Number(e.target.value) })}
            className="border rounded p-1 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {colors.map((c) => (
          <button
            key={c}
            onClick={() => onPriceChange((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]))}
            className={`h-8 w-8 rounded-full border-2 ${
              colors.includes(c) ? "border-primary" : "border-transparent"
            }`}
            style={{ backgroundColor: c }}
            title={colors.includes(c) ? "Selected" : "Select"}
          />
        ))}
      </div>
    </div>
  );
}