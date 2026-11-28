"use client";

import { useState } from "react";

export default function TryOnViewer() {
  const [gender, setGender] = useState<"men" | "women">("men");
  const [clothing, setClothing] = useState<"top" | "bottom" | "outerwear">("top");

  const toggleGender = () => setGender((prev) => (prev === "men" ? "women" : "men"));
  const chooseClothing = (type: "top" | "bottom" | "outerwear") => setClothing(type);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">3D Try‑On Studio</h2>

      <div className="flex items-center justify-between mb-4">
        <button
          onClick={toggleGender}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 py-1 px-3 rounded"
        >
          {gender === "men" ? "Men" : "Women"}
        </button>

        <span className="text-sm">Showing: {clothing}</span>
      </div>

      <model-viewer
        src="https://cdn.jsdelivr.net/gh/google/model-viewer/samples/33-skateboard.glb"
        alt="3D Model"
        camera-controls
        auto-rotate
        ar
        className="w-full h-96 border rounded"
      />

      <div className="flex gap-2 mt-4">
        <button
          onClick={() => chooseClothing("top")}
          className={`px-4 py-2 rounded ${
            clothing === "top" ? "bg-primary" : "bg-gray-200"
          } text-white`}
        >
          Top
        </button>
        <button
          onClick={() => chooseClothing("bottom")}
          className={`px-4 py-2 rounded ${
            clothing === "bottom" ? "bg-primary" : "bg-gray-200"
          } text-white`}
        >
          Bottom
        </button>
        <button
          onClick={() => chooseClothing("outerwear")}
          className={`px-4 py-2 rounded ${
            clothing === "outerwear" ? "bg-primary" : "bg-gray-200"
          } text-white`}
        >
          Outerwear
        </button>
      </div>
    </div>
  );
}