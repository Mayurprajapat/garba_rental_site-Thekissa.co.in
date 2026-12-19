"use client";

import { useState } from "react";

export default function SwipeNav({ value, onChange }: { value: "men" | "women"; onChange: (v: "men" | "women") => void }) {
  return (
    <div className="bg-slate2 rounded-2xl border-white-10 p-6 flex justify-center space-x-6">
      <button
        onClick={() => onChange("men")}
        className={`text-off-70 font-medium hover:text-lime transition-colors ${value === "men" ? "border-lime border-white-15 rounded-full px-4 py-2" : "border-transparent"}`}
      >
        Men
      </button>
      <button
        onClick={() => onChange("women")}
        className={`text-off-70 font-medium hover:text-lime transition-colors ${value === "women" ? "border-lime border-white-15 rounded-full px-4 py-2" : "border-transparent"}`}
      >
        Women
      </button>
    </div>
  );
}