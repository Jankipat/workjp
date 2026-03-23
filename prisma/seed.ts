import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.fAQ.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // Create categories
  const bagels = await prisma.category.create({
    data: { name: "Bagels", slug: "bagels", description: "Fresh-baked daily, boiled and baked the traditional way", sortOrder: 1 },
  });
  const spreads = await prisma.category.create({
    data: { name: "Spreads", slug: "spreads", description: "Creamy, flavorful spreads made fresh", sortOrder: 2 },
  });
  const breakfast = await prisma.category.create({
    data: { name: "Breakfast Sandwiches", slug: "breakfast-sandwiches", description: "Hot breakfast sandwiches on your choice of bagel", sortOrder: 3 },
  });
  const deli = await prisma.category.create({
    data: { name: "Deli Sandwiches", slug: "deli-sandwiches", description: "Classic deli sandwiches piled high", sortOrder: 4 },
  });
  const drinks = await prisma.category.create({
    data: { name: "Drinks", slug: "drinks", description: "Hot and cold beverages", sortOrder: 5 },
  });
  const sides = await prisma.category.create({
    data: { name: "Sides", slug: "sides", description: "Perfect additions to any meal", sortOrder: 6 },
  });
  const catering = await prisma.category.create({
    data: { name: "Catering", slug: "catering", description: "Platters and packages for groups and events", sortOrder: 7 },
  });

  // Seed products
  const products = [
    // Bagels
    { name: "Plain Bagel", slug: "plain-bagel", price: 1.99, categoryId: bagels.id, description: "Classic plain bagel, crispy outside, chewy inside", allergens: "gluten", calories: 270 },
    { name: "Everything Bagel", slug: "everything-bagel", price: 2.29, categoryId: bagels.id, description: "Topped with sesame, poppy, onion, garlic, and salt", allergens: "gluten,sesame", calories: 290 },
    { name: "Sesame Bagel", slug: "sesame-bagel", price: 2.19, categoryId: bagels.id, description: "Generously coated with toasted sesame seeds", allergens: "gluten,sesame", calories: 280 },
    { name: "Poppy Bagel", slug: "poppy-bagel", price: 2.19, categoryId: bagels.id, description: "Topped with crunchy poppy seeds", allergens: "gluten", calories: 280 },
    { name: "Cinnamon Raisin Bagel", slug: "cinnamon-raisin-bagel", price: 2.29, categoryId: bagels.id, description: "Sweet cinnamon swirled with plump raisins", allergens: "gluten", calories: 310 },
    { name: "Whole Wheat Bagel", slug: "whole-wheat-bagel", price: 2.29, categoryId: bagels.id, description: "Hearty whole wheat flour for a nutty flavor", allergens: "gluten", calories: 260 },
    { name: "Onion Bagel", slug: "onion-bagel", price: 2.19, categoryId: bagels.id, description: "Topped with savory dried onion flakes", allergens: "gluten", calories: 280 },
    { name: "Garlic Bagel", slug: "garlic-bagel", price: 2.19, categoryId: bagels.id, description: "Roasted garlic baked right in", allergens: "gluten", calories: 280 },
    { name: "Pumpernickel Bagel", slug: "pumpernickel-bagel", price: 2.29, categoryId: bagels.id, description: "Dark, rich, and slightly sweet", allergens: "gluten", calories: 275 },
    { name: "Egg Bagel", slug: "egg-bagel", price: 2.29, categoryId: bagels.id, description: "Rich and golden with eggs in the dough", allergens: "gluten,eggs", calories: 290 },
    { name: "Blueberry Bagel", slug: "blueberry-bagel", price: 2.39, categoryId: bagels.id, description: "Bursting with real blueberries", allergens: "gluten", calories: 300 },
    { name: "Jalapeño Cheddar Bagel", slug: "jalapeno-cheddar-bagel", price: 2.49, categoryId: bagels.id, description: "Spicy jalapeños with melted cheddar", allergens: "gluten,dairy", calories: 320 },
    { name: "Asiago Bagel", slug: "asiago-bagel", price: 2.49, categoryId: bagels.id, description: "Topped with aged Asiago cheese", allergens: "gluten,dairy", calories: 310 },

    // Spreads
    { name: "Plain Cream Cheese", slug: "plain-cream-cheese", price: 1.49, categoryId: spreads.id, description: "Classic smooth cream cheese", allergens: "dairy", calories: 100 },
    { name: "Veggie Cream Cheese", slug: "veggie-cream-cheese", price: 1.79, categoryId: spreads.id, description: "Mixed with diced vegetables", allergens: "dairy", calories: 90 },
    { name: "Scallion Cream Cheese", slug: "scallion-cream-cheese", price: 1.79, categoryId: spreads.id, description: "Blended with fresh scallions", allergens: "dairy", calories: 95 },
    { name: "Strawberry Cream Cheese", slug: "strawberry-cream-cheese", price: 1.79, categoryId: spreads.id, description: "Sweet strawberry cream cheese", allergens: "dairy", calories: 110 },
    { name: "Honey Walnut Cream Cheese", slug: "honey-walnut-cream-cheese", price: 1.99, categoryId: spreads.id, description: "Honey and crunchy walnuts", allergens: "dairy,tree nuts", calories: 120 },
    { name: "Lox Spread", slug: "lox-spread", price: 2.49, categoryId: spreads.id, description: "Cream cheese blended with smoked salmon", allergens: "dairy,fish", calories: 110 },
    { name: "Butter", slug: "butter", price: 0.99, categoryId: spreads.id, description: "Creamy whipped butter", allergens: "dairy", calories: 100 },

    // Breakfast Sandwiches
    { name: "Egg & Cheese", slug: "egg-cheese-sandwich", price: 4.99, categoryId: breakfast.id, description: "Fluffy egg with melted American cheese on your choice of bagel", allergens: "gluten,dairy,eggs", calories: 420 },
    { name: "Bacon Egg & Cheese", slug: "bacon-egg-cheese", price: 5.99, categoryId: breakfast.id, description: "Crispy bacon with egg and cheese on your choice of bagel", allergens: "gluten,dairy,eggs", calories: 520 },
    { name: "Sausage Egg & Cheese", slug: "sausage-egg-cheese", price: 5.99, categoryId: breakfast.id, description: "Savory sausage patty with egg and cheese", allergens: "gluten,dairy,eggs", calories: 560 },
    { name: "Ham Egg & Cheese", slug: "ham-egg-cheese", price: 5.99, categoryId: breakfast.id, description: "Sliced ham with egg and melted cheese", allergens: "gluten,dairy,eggs", calories: 480 },
    { name: "Western Egg Sandwich", slug: "western-egg-sandwich", price: 6.49, categoryId: breakfast.id, description: "Egg with peppers, onions, ham, and cheese", allergens: "gluten,dairy,eggs", calories: 510 },

    // Deli Sandwiches
    { name: "Turkey Club", slug: "turkey-club", price: 8.99, categoryId: deli.id, description: "Sliced turkey, bacon, lettuce, tomato, and mayo", allergens: "gluten,eggs", calories: 580 },
    { name: "Roast Beef", slug: "roast-beef-sandwich", price: 8.99, categoryId: deli.id, description: "Thinly sliced roast beef with horseradish sauce", allergens: "gluten", calories: 550 },
    { name: "Tuna Salad", slug: "tuna-salad-sandwich", price: 7.99, categoryId: deli.id, description: "House-made tuna salad with lettuce and tomato", allergens: "gluten,fish,eggs", calories: 490 },
    { name: "Chicken Salad", slug: "chicken-salad-sandwich", price: 8.49, categoryId: deli.id, description: "Fresh chicken salad with celery and herbs", allergens: "gluten,eggs", calories: 470 },
    { name: "BLT", slug: "blt-sandwich", price: 7.49, categoryId: deli.id, description: "Crispy bacon, fresh lettuce, and ripe tomato", allergens: "gluten,eggs", calories: 510 },
    { name: "Lox & Cream Cheese", slug: "lox-cream-cheese-sandwich", price: 10.99, categoryId: deli.id, description: "Smoked salmon with cream cheese, capers, red onion, and tomato", allergens: "gluten,dairy,fish", calories: 460 },

    // Drinks
    { name: "Hot Coffee", slug: "hot-coffee", price: 2.49, categoryId: drinks.id, description: "Fresh-brewed premium coffee", allergens: null, calories: 5 },
    { name: "Iced Coffee", slug: "iced-coffee", price: 3.29, categoryId: drinks.id, description: "Cold-brewed and served over ice", allergens: null, calories: 10 },
    { name: "Latte", slug: "latte", price: 4.49, categoryId: drinks.id, description: "Espresso with steamed milk", allergens: "dairy", calories: 190 },
    { name: "Cappuccino", slug: "cappuccino", price: 4.49, categoryId: drinks.id, description: "Espresso with frothed milk", allergens: "dairy", calories: 120 },
    { name: "Hot Chocolate", slug: "hot-chocolate", price: 3.49, categoryId: drinks.id, description: "Rich and creamy hot chocolate", allergens: "dairy", calories: 250 },
    { name: "Hot Tea", slug: "hot-tea", price: 2.29, categoryId: drinks.id, description: "Selection of premium teas", allergens: null, calories: 0 },
    { name: "Orange Juice", slug: "orange-juice", price: 2.99, categoryId: drinks.id, description: "Fresh-squeezed orange juice", allergens: null, calories: 110 },
    { name: "Fruit Smoothie", slug: "fruit-smoothie", price: 5.49, categoryId: drinks.id, description: "Blended fresh fruits with yogurt", allergens: "dairy", calories: 280 },

    // Sides
    { name: "Chips", slug: "chips", price: 1.49, categoryId: sides.id, description: "Kettle-cooked potato chips", allergens: null, calories: 150 },
    { name: "Chocolate Chip Cookie", slug: "chocolate-chip-cookie", price: 2.29, categoryId: sides.id, description: "Fresh-baked chocolate chip cookie", allergens: "gluten,dairy,eggs", calories: 320 },
    { name: "Blueberry Muffin", slug: "blueberry-muffin", price: 2.99, categoryId: sides.id, description: "Moist blueberry muffin baked fresh", allergens: "gluten,dairy,eggs", calories: 380 },
    { name: "Cheese Danish", slug: "cheese-danish", price: 2.99, categoryId: sides.id, description: "Flaky pastry with sweet cheese filling", allergens: "gluten,dairy,eggs", calories: 350 },

    // Catering
    { name: "Bagel Platter", slug: "bagel-platter", price: 29.99, categoryId: catering.id, description: "Dozen assorted bagels with 3 spreads. Serves 10-12.", allergens: "gluten,dairy", calories: null },
    { name: "Sandwich Platter", slug: "sandwich-platter", price: 49.99, categoryId: catering.id, description: "Assorted deli sandwiches. Serves 8-10.", allergens: "gluten,dairy,eggs", calories: null },
    { name: "Boxed Lunch", slug: "boxed-lunch", price: 12.99, categoryId: catering.id, description: "Sandwich, chips, cookie, and drink per person", allergens: "gluten,dairy,eggs", calories: null },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  // Seed FAQs
  const faqs = [
    { question: "What are your store hours?", answer: "We're open Monday-Friday 6:00 AM - 6:00 PM, Saturday 7:00 AM - 5:00 PM, and Sunday 7:00 AM - 3:00 PM.", category: "hours", sortOrder: 1 },
    { question: "Where are you located?", answer: "We're located at 123 Main Street, New York, NY 10001. You can find us on the corner of Main and Broadway.", category: "hours", sortOrder: 2 },
    { question: "Do you offer delivery?", answer: "Yes! We offer delivery through our app for orders within a 3-mile radius. Delivery fee is $2.99 for orders under $15.", category: "ordering", sortOrder: 3 },
    { question: "What allergens are in your products?", answer: "We clearly label allergens for each product. Common allergens include gluten, dairy, eggs, sesame, tree nuts, and fish. Please check individual product pages or ask our AI assistant for specific allergen info.", category: "allergens", sortOrder: 4 },
    { question: "Are your bagels vegan?", answer: "Most of our plain bagels (Plain, Everything, Sesame, Poppy, Onion, Garlic, Pumpernickel, Whole Wheat) are vegan. Egg bagels and cheese bagels contain animal products.", category: "allergens", sortOrder: 5 },
    { question: "Do you have gluten-free options?", answer: "Currently we don't offer gluten-free bagels, but our spreads (without a bagel), drinks, and chips are gluten-free options.", category: "allergens", sortOrder: 6 },
    { question: "How do I place a catering order?", answer: "You can order catering through our app or by calling us at (555) 123-4567. We recommend placing catering orders at least 24 hours in advance.", category: "catering", sortOrder: 7 },
    { question: "What is your refund policy?", answer: "If you're not satisfied with your order, please contact us within 24 hours. We'll either remake your order or issue a full refund.", category: "general", sortOrder: 8 },
    { question: "Do you have a rewards program?", answer: "Yes! Create an account and earn points with every purchase. Every $50 spent earns you a free bagel with spread.", category: "general", sortOrder: 9 },
    { question: "Can I customize my sandwich?", answer: "Absolutely! Choose your bagel, spread, and toppings. You can also request your bagel toasted. Use the customization options when adding items to your cart.", category: "ordering", sortOrder: 10 },
    { question: "How far in advance can I place an order?", answer: "You can place orders up to 7 days in advance. Select your preferred pickup time during checkout.", category: "ordering", sortOrder: 11 },
    { question: "Do you offer gift cards?", answer: "Yes, digital gift cards are available in amounts from $10 to $100. Visit our Gift Cards page or ask in-store.", category: "general", sortOrder: 12 },
  ];

  for (const faq of faqs) {
    await prisma.fAQ.create({ data: faq });
  }

  console.log("Seed data created successfully!");
  console.log(`Created ${products.length} products across 7 categories`);
  console.log(`Created ${faqs.length} FAQs`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
