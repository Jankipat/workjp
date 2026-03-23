"use client";

import Link from "next/link";

export default function AccountPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8">
        My Account
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          href="/orders"
          className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-lg text-secondary mb-2">Order History</h2>
          <p className="text-sm text-secondary/60">View your past orders and reorder favorites</p>
        </Link>

        <Link
          href="/account/favorites"
          className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-lg text-secondary mb-2">Favorite Orders</h2>
          <p className="text-sm text-secondary/60">Quick access to your saved orders</p>
        </Link>

        <Link
          href="/cart"
          className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-lg text-secondary mb-2">Current Cart</h2>
          <p className="text-sm text-secondary/60">View and edit your current order</p>
        </Link>

        <Link
          href="/support"
          className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 hover:shadow-md transition-shadow"
        >
          <h2 className="font-bold text-lg text-secondary mb-2">Help & Support</h2>
          <p className="text-sm text-secondary/60">FAQs, contact info, and chat support</p>
        </Link>
      </div>
    </div>
  );
}
