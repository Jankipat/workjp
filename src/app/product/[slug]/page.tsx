import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-6 text-sm">
        <Link href="/menu" className="text-primary hover:text-primary-dark">
          Menu
        </Link>
        <span className="mx-2 text-secondary/30">/</span>
        <Link
          href={`/menu/${product.category.slug}`}
          className="text-primary hover:text-primary-dark"
        >
          {product.category.name}
        </Link>
        <span className="mx-2 text-secondary/30">/</span>
        <span className="text-secondary/60">{product.name}</span>
      </nav>

      <div className="bg-white rounded-2xl shadow-md p-8 border border-tan/20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image Placeholder */}
          <div className="bg-cream rounded-xl flex items-center justify-center py-16">
            <span className="text-8xl">
              {getCategoryEmoji(product.category.slug)}
            </span>
          </div>

          {/* Product Info */}
          <div>
            <span className="text-sm text-tan font-medium">
              {product.category.name}
            </span>
            <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mt-1 mb-4">
              {product.name}
            </h1>
            <p className="text-secondary/70 mb-6">{product.description}</p>

            <div className="text-3xl font-bold text-primary mb-6">
              ${product.price.toFixed(2)}
            </div>

            {/* Nutrition & Allergens */}
            <div className="space-y-3 mb-6">
              {product.calories && (
                <div className="flex items-center gap-2 text-sm text-secondary/60">
                  <span>🔥</span>
                  <span>{product.calories} calories</span>
                </div>
              )}
              {product.allergens && (
                <div>
                  <span className="text-sm text-secondary/60 block mb-1">
                    Allergens:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {product.allergens.split(",").map((a) => (
                      <span
                        key={a}
                        className="text-xs px-3 py-1 bg-cream rounded-full text-secondary/70 border border-tan/30"
                      >
                        {a.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <AddToCartButton productId={product.id} productName={product.name} price={product.price} />
          </div>
        </div>
      </div>
    </div>
  );
}

function getCategoryEmoji(slug: string): string {
  const map: Record<string, string> = {
    bagels: "🥯",
    spreads: "🧈",
    "breakfast-sandwiches": "🍳",
    "deli-sandwiches": "🥪",
    drinks: "☕",
    sides: "🍪",
    catering: "🎉",
  };
  return map[slug] || "🍽️";
}
