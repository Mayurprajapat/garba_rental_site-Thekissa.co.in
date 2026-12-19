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
      className="bg-slate2 rounded-2xl border-white-10 overflow-hidden group:hover:border-lime transition-colors group:hover:bg-lime/5"
      style={{ backgroundImage: `url(${product.image})` }}
    >
      <div className="p-6 flex flex-col h-full">
        <h3 className="text-xl font-semibold text-noir mb-2">{product.name}</h3>
        <p className="text-off-70 text-sm mb-auto">{product.price}₹</p>
        <div className="mt-auto flex justify-center">
          <a href="#"
            className="w-full bg-lime text-noir rounded-2xl py-2 font-medium transition-colors hover:bg-noir hover:text-lime">
            Quick View
          </a>
        </div>
      </div>
    </div>
  );
}