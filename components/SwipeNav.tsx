"use client";

import { useState } from "react";

export default function SwipeNav({ value, onChange }: { value: "men" | "women"; onChange: (v: "men" | "women") => void }) {
  return (
    <div className="bg-white shadow rounded-lg p-4 flex justify-center space-x-6">
      <button
        onClick={() => onChange("men")}
        className="text-gray-800 font-medium hover:text-primary transition-colors"
      >
        Men
      </button>
      <button
        onClick={() => onChange("women")}
        className="text-gray-800 font-medium hover:text-primary transition-colors"
      >
        Women
      </button>
    </div>
  );
}