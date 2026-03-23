"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { STORE_INFO } from "@/lib/constants";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");

  const subtotal = getTotal();
  const tax = subtotal * STORE_INFO.taxRate;
  const total = subtotal + tax;

  if (items.length === 0) {
    router.push("/cart");
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            customizations: item.customizations,
          })),
          subtotal,
          tax,
          total,
          notes,
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
        }),
      });

      if (res.ok) {
        const order = await res.json();
        clearCart();
        router.push(`/orders/${order.id}`);
      }
    } catch {
      alert("Failed to place order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Customer Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-tan/20">
            <h2 className="font-bold text-lg text-secondary mb-4">Your Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-tan/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-cream"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-tan/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-cream"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Phone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2 border border-tan/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-cream"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-secondary mb-1">Special Instructions</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Any special requests..."
                  className="w-full px-4 py-2 border border-tan/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-cream"
                />
              </div>
            </div>
          </div>

          {/* Order Items Review */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-tan/20">
            <h2 className="font-bold text-lg text-secondary mb-4">Order Items</h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.quantity}x {item.productName}
                  </span>
                  <span className="font-medium">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>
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
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-6 bg-primary text-secondary py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            {isSubmitting ? "Placing Order..." : `Place Order - $${total.toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
