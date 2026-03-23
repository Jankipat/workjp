"use client";

import Link from "next/link";
import { useCartStore } from "@/stores/cart-store";
import { STORE_INFO } from "@/lib/constants";

export default function CartPage() {
  const { items, removeItem, updateQuantity, getTotal, clearCart } = useCartStore();
  const subtotal = getTotal();
  const tax = subtotal * STORE_INFO.taxRate;
  const total = subtotal + tax;

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="text-6xl mb-4">B</div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-4">
          Your Cart is Empty
        </h1>
        <p className="text-secondary/60 mb-8">
          Looks like you haven&apos;t added any items yet. Browse our menu to find something delicious!
        </p>
        <Link
          href="/menu"
          className="inline-block bg-primary text-secondary px-8 py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors"
        >
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8">
        Your Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-xl p-4 shadow-sm border border-tan/20 flex items-center justify-between"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-secondary">{item.productName}</h3>
                <p className="text-primary font-bold">${item.price.toFixed(2)}</p>
                {item.customizations && (
                  <p className="text-xs text-secondary/50 mt-1">{item.customizations}</p>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-tan/30 rounded-lg">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-2 py-1 text-secondary hover:bg-cream text-sm"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-2 py-1 text-secondary hover:bg-cream text-sm"
                  >
                    +
                  </button>
                </div>

                <span className="font-semibold text-secondary w-16 text-right">
                  ${(item.price * item.quantity).toFixed(2)}
                </span>

                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-500 hover:text-red-700 ml-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          ))}

          <button
            onClick={clearCart}
            className="text-sm text-red-500 hover:text-red-700"
          >
            Clear Cart
          </button>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 h-fit">
          <h2 className="font-bold text-lg text-secondary mb-4">Order Summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-secondary/60">Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-secondary/60">Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="border-t border-tan/20 pt-2 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">${total.toFixed(2)}</span>
            </div>
          </div>
          <Link
            href="/checkout"
            className="block w-full mt-6 bg-primary text-secondary text-center py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
