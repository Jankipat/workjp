import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;

  const category = await prisma.category.findUnique({
    where: { slug },
    include: {
      products: {
        where: { isAvailable: true },
        orderBy: { name: "asc" },
      },
    },
  });

  if (!category) {
    notFound();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <nav className="mb-4 text-sm">
        <Link href="/menu" className="text-primary hover:text-primary-dark">
          ← Back to Menu
        </Link>
      </nav>

      <h1 className="text-4xl font-bold font-[family-name:var(--font-display)] text-secondary mb-2">
        {category.name}
      </h1>
      {category.description && (
        <p className="text-secondary/60 mb-8">{category.description}</p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {category.products.map((product) => (
          <Link
            key={product.id}
            href={`/product/${product.slug}`}
            className="bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow border border-tan/20 hover:border-primary"
          >
            <h3 className="font-semibold text-secondary text-lg">{product.name}</h3>
            <p className="text-sm text-secondary/60 mt-1 line-clamp-2">
              {product.description}
            </p>
            <div className="flex justify-between items-center mt-3">
              <span className="text-primary font-bold text-lg">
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
    </div>
  );
}
