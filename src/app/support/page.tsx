import { prisma } from "@/lib/db";
import { STORE_INFO } from "@/lib/constants";

export default async function SupportPage() {
  const faqs = await prisma.fAQ.findMany({
    orderBy: { sortOrder: "asc" },
  });

  // Group FAQs by category
  const faqsByCategory = faqs.reduce(
    (acc, faq) => {
      if (!acc[faq.category]) acc[faq.category] = [];
      acc[faq.category].push(faq);
      return acc;
    },
    {} as Record<string, typeof faqs>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-4xl font-bold font-[family-name:var(--font-display)] text-secondary mb-2">
        Help & Support
      </h1>
      <p className="text-secondary/60 mb-8">
        Find answers to common questions or chat with Manny for instant help.
      </p>

      {/* Contact Info */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-tan/20 mb-8">
        <h2 className="font-bold text-lg text-secondary mb-4">Contact Us</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="text-sm text-secondary/60 block">Phone</span>
            <span className="font-medium">{STORE_INFO.phone}</span>
          </div>
          <div>
            <span className="text-sm text-secondary/60 block">Email</span>
            <span className="font-medium">{STORE_INFO.email}</span>
          </div>
          <div>
            <span className="text-sm text-secondary/60 block">Address</span>
            <span className="font-medium">{STORE_INFO.address}</span>
          </div>
        </div>
      </div>

      {/* FAQs */}
      <h2 className="text-2xl font-bold font-[family-name:var(--font-display)] text-secondary mb-6">
        Frequently Asked Questions
      </h2>

      {Object.entries(faqsByCategory).map(([category, categoryFaqs]) => (
        <div key={category} className="mb-8">
          <h3 className="font-semibold text-primary capitalize mb-3">
            {category === "hours" ? "Hours & Location" : category}
          </h3>
          <div className="space-y-3">
            {categoryFaqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-tan/20"
              >
                <h4 className="font-semibold text-secondary mb-2">{faq.question}</h4>
                <p className="text-sm text-secondary/70">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* Chat CTA */}
      <div className="bg-secondary rounded-xl p-8 text-center mt-8">
        <h3 className="text-primary font-bold text-xl mb-2">
          Still have questions?
        </h3>
        <p className="text-cream/80 mb-4">
          Chat with Manny, our AI assistant, for instant help with orders,
          menu questions, or any other concerns.
        </p>
        <p className="text-cream/60 text-sm">
          Click the chat button in the bottom-right corner to get started.
        </p>
      </div>
    </div>
  );
}
