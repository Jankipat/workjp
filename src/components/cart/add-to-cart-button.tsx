"use client";

import { useState } from "react";
import { useCartStore } from "@/stores/cart-store";

interface AddToCartButtonProps {
  productId: string;
  productName: string;
  price: number;
}

export function AddToCartButton({ productId, productName, price }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const handleAdd = () => {
    addItem({ productId, productName, price, quantity });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Quantity selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-secondary/60">Quantity:</span>
        <div className="flex items-center border border-tan/30 rounded-lg">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="px-3 py-2 text-secondary hover:bg-cream transition-colors"
          >
            -
          </button>
          <span className="px-4 py-2 font-semibold text-secondary">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="px-3 py-2 text-secondary hover:bg-cream transition-colors"
          >
            +
          </button>
        </div>
      </div>

      {/* Add to cart button */}
      <button
        onClick={handleAdd}
        className={`w-full py-3 rounded-lg font-bold text-lg transition-colors ${
          added
            ? "bg-green-600 text-white"
            : "bg-primary text-secondary hover:bg-primary-dark"
        }`}
      >
        {added ? "Added to Cart!" : `Add to Cart - $${(price * quantity).toFixed(2)}`}
      </button>
    </div>
  );
}
