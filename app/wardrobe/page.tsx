import { useWardrobe } from "@/components/WardrobeContext";
import { useState } from "react";

export default function WardrobePage() {
  const { savedItems, savedOutfits, addItem, removeItem } = useWardrobe();
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  const handleAdd = (productId: string) => {
    addItem(productId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-4">My Wardrobe</h1>

        {/* Mock product list with add button */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {[1, 2, 3, 4, 4].map((id) => (
            <div key={id} className="border rounded p-4">
              <p>Product {id}</p>
              <button
                onClick={() => {
                  setSelectedProduct(id);
                  addItem(id);
                }}
                className="mt-2 w-full bg-primary text-white py-1 rounded hover:bg-primary/90"
              >
                Add to Wardrobe
              </button>
            </div>
          ))}
        </div>

        {/* Product detail */}
        {selectedProduct && (
          <div className="bg-white p-4 rounded shadow mb-6">
            <h2 className="text-xl font-semibold mb-2">Product {selectedProduct}</h2>
            <button
              onClick={() => {
                removeItem(selectedProduct);
                setSelectedProduct(null);
              }}
              className="mt-2 w-full bg-red-600 text-white py-1 rounded hover:bg-red-700"
            >
              Remove
            </button>
          </div>
        )}

        {/* Saved outfits */}
        <h2 className="text-2xl font-semibold mb-4">Saved Outfits</h2>
        {savedOutfits.length === 0 ? (
          <p className="text-gray-500">No outfits saved yet.</p>
        ) : (
          <ul className="space-y-3">
            {savedOutfits.map((outfit) => (
              <li key={outfit.id} className="p-4 border rounded bg-gray-50">
                <strong>{outfit.name}</strong>
                <ul className="list-disc pl-5">
                  {outfit.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}