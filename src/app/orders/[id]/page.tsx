"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

interface OrderDetail {
  id: string;
  status: string;
  total: number;
  subtotal: number;
  tax: number;
  notes: string | null;
  createdAt: string;
  items: {
    id: string;
    quantity: number;
    price: number;
    customizations: string | null;
    product: { name: string; slug: string };
  }[];
}

const STATUS_STEPS = ["confirmed", "preparing", "ready", "completed"];

export default function OrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(setOrder)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-secondary/60">Loading order...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold text-secondary">Order Not Found</h1>
      </div>
    );
  }

  const currentStep = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6">
        <Link href="/orders" className="text-primary hover:text-primary-dark text-sm">
          &larr; Back to Orders
        </Link>
      </nav>

      <div className="bg-white rounded-2xl p-8 shadow-md border border-tan/20">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-2xl font-bold font-[family-name:var(--font-display)] text-secondary">
              Order #{order.id.slice(-6).toUpperCase()}
            </h1>
            <p className="text-sm text-secondary/60 mt-1">
              Placed on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>

        {/* Status Timeline */}
        {order.status !== "cancelled" && (
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex-1 flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      i <= currentStep
                        ? "bg-primary text-secondary"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    {i <= currentStep ? "\u2713" : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        i < currentStep ? "bg-primary" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {STATUS_STEPS.map((step) => (
                <span key={step} className="text-xs text-secondary/60 capitalize">
                  {step}
                </span>
              ))}
            </div>
          </div>
        )}

        {order.status === "cancelled" && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            This order has been cancelled.
          </div>
        )}

        {/* Order Items */}
        <h2 className="font-bold text-lg text-secondary mb-4">Items</h2>
        <div className="space-y-3 mb-6">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between items-center py-2 border-b border-tan/10">
              <div>
                <span className="font-medium text-secondary">
                  {item.quantity}x {item.product.name}
                </span>
                {item.customizations && (
                  <p className="text-xs text-secondary/50">{item.customizations}</p>
                )}
              </div>
              <span className="font-medium">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        {/* Order Total */}
        <div className="border-t border-tan/20 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-secondary/60">Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-secondary/60">Tax</span>
            <span>${order.tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between font-bold text-lg pt-2 border-t border-tan/20">
            <span>Total</span>
            <span className="text-primary">${order.total.toFixed(2)}</span>
          </div>
        </div>

        {order.notes && (
          <div className="mt-6 p-4 bg-cream rounded-lg">
            <span className="text-sm font-medium text-secondary">Notes: </span>
            <span className="text-sm text-secondary/70">{order.notes}</span>
          </div>
        )}
      </div>
    </div>
  );
}
