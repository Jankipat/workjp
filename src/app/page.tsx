import Link from "next/link";
import { prisma } from "@/lib/db";

export default async function HomePage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        take: 4,
        where: { isAvailable: true },
      },
    },
  });

  const featuredProducts = await prisma.product.findMany({
    where: { isAvailable: true },
    take: 6,
    include: { category: true },
    orderBy: { price: "desc" },
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-secondary text-cream py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl md:text-6xl font-bold font-[family-name:var(--font-display)] text-primary mb-6">
            Fresh-Baked Bagels
            <br />
            <span className="text-cream">Made Daily</span>
          </h1>
          <p className="text-xl text-cream/80 max-w-2xl mx-auto mb-8">
            New York&apos;s finest bagels, sandwiches, and coffee. Order ahead and
            skip the line, or chat with Manny, our AI assistant, for
            personalized recommendations.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/menu"
              className="bg-primary text-secondary px-8 py-3 rounded-lg font-bold text-lg hover:bg-primary-dark transition-colors"
            >
              Browse Menu
            </Link>
            <button
              className="border-2 border-primary text-primary px-8 py-3 rounded-lg font-bold text-lg hover:bg-primary hover:text-secondary transition-colors"
              id="chat-cta"
            >
              Chat with Manny
            </button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8 text-center">
            Our Menu
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((category) => (
              <Link
                key={category.id}
                href={`/menu/${category.slug}`}
                className="bg-white rounded-xl p-6 text-center shadow-md hover:shadow-lg transition-shadow border border-tan/20 hover:border-primary"
              >
                <div className="text-4xl mb-3">
                  {getCategoryEmoji(category.slug)}
                </div>
                <h3 className="font-semibold text-secondary">{category.name}</h3>
                <p className="text-sm text-secondary/60 mt-1">
                  {category.products.length} items
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-8 text-center">
            Popular Items
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Link
                key={product.id}
                href={`/product/${product.slug}`}
                className="bg-cream rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow border border-tan/20"
              >
                <div className="text-5xl mb-4 text-center">
                  {getCategoryEmoji(product.category.slug)}
                </div>
                <h3 className="font-semibold text-lg text-secondary">
                  {product.name}
                </h3>
                <p className="text-sm text-secondary/60 mt-1 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-primary font-bold text-lg">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="text-sm text-tan">{product.category.name}</span>
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/menu"
              className="inline-block bg-primary text-secondary px-8 py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors"
            >
              View Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* AI Assistant Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold font-[family-name:var(--font-display)] text-secondary mb-4">
            Meet Manny, Your AI Assistant
          </h2>
          <p className="text-lg text-secondary/70 max-w-2xl mx-auto mb-8">
            Need help choosing? Want to reorder your usual? Have a question?
            Manny can help you with menu recommendations, order tracking,
            and customer support — available 24/7.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { icon: "magnifier", title: "Product Discovery", desc: "Get personalized menu recommendations based on your preferences" },
              { icon: "package", title: "Order Tracking", desc: "Check your order status and reorder favorites with one click" },
              { icon: "chat", title: "Live Support", desc: "Instant answers to FAQs or escalation to our team when needed" },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-xl p-6 shadow-md border border-tan/20">
                <div className="text-4xl mb-3">
                  {feature.icon === "magnifier" ? "O" : feature.icon === "package" ? "P" : "C"}
                </div>
                <h3 className="font-semibold text-secondary mb-2">{feature.title}</h3>
                <p className="text-sm text-secondary/60">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function getCategoryEmoji(slug: string): string {
  const map: Record<string, string> = {
    bagels: "B",
    spreads: "S",
    "breakfast-sandwiches": "E",
    "deli-sandwiches": "D",
    drinks: "C",
    sides: "K",
    catering: "P",
  };
  return map[slug] || "F";
}
