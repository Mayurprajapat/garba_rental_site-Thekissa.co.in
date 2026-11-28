"use client";

import { useHover } from "@/components/hooks/useHover";

type Product = {
  id: string;
  name: string;
  price: number;
  color: string;
  image: string;
};

export default function ProductCard({ product }: { product: Product }) {
  const { isHover } = useHover<HTMLDivElement>();

  return (
    <div
      className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-xl transition-shadow duration-300"
      style={{ backgroundImage: `linear-gradient(rgba(255,255,255,0.8), rgba(255,255,255,0.8)), url(${product.image})` }}
    >
      <div className="p-6">
        <h3 className="text-xl font-semibold text-primary">{product.name}</h3>
        <p className="text-gray-600">{product.price}₹</p>
        <div className="flex justify-center mt-2">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            product.color === "#e53935"
              ? "bg-red-600 text-white"
              : product.color === "#81d4fa"
              ? "bg-blue-600 text-white"
              : product.color === "#43a047"
              ? "bg-green-600 text-white"
              : product.color === "#ff7043"
              ? "bg-yellow-600 text-black"
              : "bg-purple-600 text-white"
          }`}>
            {product.color}
          </span>
        </div>
      </div>
      <div className="p-6 text-center">
        <a href="#"
          className="bg-primary/30 hover:bg-primary/40 text-primary transition-colors">
          Quick View
        </a>
      </div>
    </div>
  );
}