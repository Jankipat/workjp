import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function MenuPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        where: { isAvailable: true },
        orderBy: { name: "asc" },
      },
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold font-[family-name:var(--font-display)] text-secondary mb-2">
        Our Menu
      </h1>
      <p className="text-secondary/60 mb-8">
        Fresh-baked bagels, sandwiches, and more — made daily with love.
      </p>

      {/* Category quick nav */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/menu/${cat.slug}`}
            className="px-4 py-2 bg-white rounded-full border border-tan/30 text-sm font-medium text-secondary hover:bg-primary hover:text-secondary hover:border-primary transition-colors"
          >
            {getCategoryEmoji(cat.slug)} {cat.name}
          </Link>
        ))}
      </div>

      {/* All categories with products */}
      {categories.map((category) => (
        <section key={category.id} id={category.slug} className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold font-[family-name:var(--font-display)] text-secondary">
              {getCategoryEmoji(category.slug)} {category.name}
            </h2>
            <Link
              href={`/menu/${category.slug}`}
              className="text-primary hover:text-primary-dark text-sm font-medium"
            >
              View All →
            </Link>
          </div>
          {category.description && (
            <p className="text-secondary/60 mb-4">{category.description}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {category.products.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border border-tan/20 hover:border-primary"
              >
                <div className="text-3xl mb-3">
                  {getCategoryEmoji(category.slug)}
                </div>
                <h3 className="font-semibold text-secondary">{product.name}</h3>
                <p className="text-sm text-secondary/60 mt-1 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex justify-between items-center mt-3">
                  <span className="text-primary font-bold">
                    ${product.price.toFixed(2)}
                  </span>
                  {product.calories && (
                    <span className="text-xs text-secondary/40">
                      {product.calories} cal
                    </span>
                  )}
                </div>
                {product.allergens && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {product.allergens.split(",").map((a) => (
                      <span
                        key={a}
                        className="text-xs px-2 py-0.5 bg-cream rounded-full text-secondary/50"
                      >
                        {a.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))}
          </div>
        </section>
      ))}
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
