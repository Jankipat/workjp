"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/stores/cart-store";

interface FavoriteOrder {
  id: string;
  name: string;
  items: { productId: string; productName: string; price: number; quantity: number }[];
  createdAt: string;
}

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const addToCart = useCartStore((s) => s.addItem);

  useEffect(() => {
    fetch("/api/favorites")
      .then((res) => (res.ok ? res.json() : []))
      .then(setFavorites)
      .finally(() => setLoading(false));
  }, []);

  const handleLoadFavorite = (favorite: FavoriteOrder) => {
    for (const item of favorite.items) {
      addToCart(item);
    }
    alert(`Added items from "${favorite.name}" to your cart!`);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-secondary/60">Loading favorites...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6">
        <Link href="/account" className="text-primary hover:text-primary-dark text-sm">
          &larr; Back to Account
        </Link>
      </nav>

      <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8">
        Favorite Orders
      </h1>

      {favorites.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-secondary mb-2">
            No Favorites Yet
          </h2>
          <p className="text-secondary/60 mb-6">
            Save your favorite orders for quick reordering. You can save favorites
            through Manny (our chat assistant) or after placing an order.
          </p>
          <Link
            href="/menu"
            className="inline-block bg-primary text-secondary px-8 py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors"
          >
            Browse Menu
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {favorites.map((fav) => (
            <div
              key={fav.id}
              className="bg-white rounded-xl p-6 shadow-sm border border-tan/20"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-secondary">{fav.name}</h3>
                  <p className="text-xs text-secondary/50">
                    Saved {new Date(fav.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleLoadFavorite(fav)}
                  className="bg-primary text-secondary px-4 py-2 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors"
                >
                  Add to Cart
                </button>
              </div>
              <div className="text-sm text-secondary/60">
                {fav.items.map((item, i) => (
                  <span key={i}>
                    {item.quantity}x {item.productName}
                    {i < fav.items.length - 1 ? ", " : ""}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
