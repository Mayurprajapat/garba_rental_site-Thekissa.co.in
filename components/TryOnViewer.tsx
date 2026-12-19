"use client";

import { useState } from "react";

export default function TryOnViewer() {
  const [gender, setGender] = useState<"men" | "women">("men");
  const [clothing, setClothing] = useState<"top" | "bottom" | "outerwear">("top");

  const toggleGender = () => setGender((prev) => (prev === "men" ? "women" : "men"));
  const chooseClothing = (type: "top" | "bottom" | "outerwear") => setClothing(type);

  return (
    <div className="bg-slate2 rounded-2xl border-white-10 p-8 max-w-2xl mx-auto">
      <h2 className="text-2xl font-display font-none text-lire mb-4">3D Try‑On Studio</h2>

      <div className="flex items-center justify-between mb-4">
        <button
          onClick={toggleGender}
          className={`bg-lime text-noir rounded-full px-4 py-2 font-medium transition-colors hover:bg-noir hover:text-lime ${gender === "men" ? "border" : "border-transparent"}`}
        >
          {gender === "men" ? "Men" : "Women"}
        </button>

        <span className="text-off-70 text-sm">Showing: {clothing}</span>
      </div>

      <div className="my-6">
        <button
          onClick={() => chooseClothing("top")}
          className={`px-4 py-2 rounded ${
            clothing === "top" ? "bg-lime text-noir" : "bg-noir text-lime border-lime"
          } transition-colors hover:bg-lime/80`}
        >
          Top
        </button>
        <button
          onClick={() => chooseClothing("bottom")}
          className={`px-4 py-2 rounded ${
            clothing === "bottom" ? "bg-lime text-noir" : "bg-noir text-lime border-lime"
          } transition-colors hover:bg-lime/80`}
        >
          Bottom
        </button>
        <button
          onClick={() => chooseClothing("outerwear")}
          className={`px-4 py-2 rounded ${
            clothing === "outerwear" ? "bg-lime text-noir" : "bg-noir text-lime border-lime"
          } transition-colors hover:bg-lime/80`}
        >
          Outerwear
        </button>
      </div>
    </div>
  );
}