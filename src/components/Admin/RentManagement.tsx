"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigate } from "react-router-dom";

interface Product {
  id: string;
  name: string;
  price: number;
  rent3: number;
  rent9: number;
  buy: number;
  category: string;
  img: string;
}

export default function RentManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      if (!supabase) {
        setErrorMessage("Supabase is not configured.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("name", { ascending: true });

      if (error) {
        setErrorMessage(error.message);
        setLoading(false);
        return;
      }
      setProducts(data as Product[]);
      setLoading(false);
    }
    fetchProducts();
  }, []);

  const handleRentToggle = async (productId: string, currentRent3: number) => {
    if (!supabase) {
      setErrorMessage("Supabase is not configured.");
      return;
    }

    const { error } = await supabase
      .from("products")
      .update({ rent3: currentRent3 === 0 ? 999 : 0 }) // 0 means not for rent, 999 means available for rent
      .eq("id", productId);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    // Refresh products list
    const { data: updatedProducts, error: refreshError } = await supabase
      .from("products")
      .select("*")
      .order("name", { ascending: true });

    if (refreshError) setErrorMessage(refreshError.message);
    else {
      setProducts(updatedProducts as Product[]);
      setErrorMessage(null);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center p-4">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2v-6a2 2 0 00-2-2h2a2 2 0 002-2v-4m0 0H7a2 2 0 00-2 2v4a2 2 0 002 2h2a2 2 0 002-2v-4m6 4l-2.286-6.857a2 2 0 00-3.429-1H5m6 4V9a2 2 0 00-2-2H9m7 4V5a2 2 0 00-2-2H9m7 4h-2.586a2 2 0 01-1.414-1l-.58-.58a2 2 0 011.414-1.414L16 6.414M14 6.414l1.414-1.411a2 2 0 011.414 1.414l-1.414 1.414" />
                </svg>
              </div>
              <span className="text-xl font-semibold text-gray-900">Rent Management</span>
            </div>
            <div className="text-sm text-gray-500">
              {products.length} products
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-4">
        {loading ? (
          <div className="min-h-screen flex items-center justify-center">Loading products...</div>
        ) : errorMessage ? (
          <div className="min-h-screen flex items-center justify-center">
            <p role="alert" className="text-red-600">{errorMessage}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="min-h-screen flex items-center justify-center">
            <p className="text-gray-500">No products found.</p>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Manage Rental Products</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className={(
                    "bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-lg transition-shadow duration-300 border-t-4 " +
                    (product.rent3 === 0 ? "border-red-500" : "border-indigo-500")
                  )}
                >
                  <div className="relative h-48 w-full">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                    {product.rent3 === 0 ? (
                      <span
                        className="absolute top-3 left-3 bg-red-500 text-white text-xs rounded px-2 py-1"
                      >
                        Not for Rent
                      </span>
                    ) : (
                      <span
                        className="absolute top-3 left-3 bg-indigo-500 text-white text-xs rounded px-2 py-1"
                      >
                        For Rent
                      </span>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 truncate">{product.name}</h3>
                    <p className="text-sm text-gray-500">{product.category}</p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="text-lg font-bold text-indigo-600">{product.price}₹</span>
                      <button
                        onClick={() => handleRentToggle(product.id, product.rent3)}
                        className="text-indigo-600 text-sm hover:underline"
                        aria-label={product.rent3 === 0 ? "Add to rent" : "Remove from rent"}
                      >
                        {product.rent3 === 0 ? "Add to Rent" : "Remove from Rent"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}