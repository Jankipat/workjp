import { prisma } from "@/lib/db";
import { STORE_INFO } from "@/lib/constants";

export async function handleToolCall(
  toolName: string,
  toolInput: Record<string, unknown>
): Promise<string> {
  switch (toolName) {
    case "search_menu":
      return searchMenu(toolInput);
    case "get_product_details":
      return getProductDetails(toolInput);
    case "add_to_cart":
      return addToCart(toolInput);
    case "view_cart":
      return viewCart();
    case "remove_from_cart":
      return removeFromCart(toolInput);
    case "get_order_status":
      return getOrderStatus(toolInput);
    case "get_order_history":
      return getOrderHistory(toolInput);
    case "reorder_previous":
      return reorderPrevious(toolInput);
    case "save_favorite":
      return saveFavorite(toolInput);
    case "get_favorites":
      return getFavorites(toolInput);
    case "search_faq":
      return searchFaq(toolInput);
    case "get_store_info":
      return getStoreInfo();
    case "escalate_to_human":
      return escalateToHuman(toolInput);
    case "request_refund":
      return requestRefund(toolInput);
    default:
      return JSON.stringify({ error: `Unknown tool: ${toolName}` });
  }
}

async function searchMenu(input: Record<string, unknown>): Promise<string> {
  const { query, category } = input as { query?: string; category?: string };

  const where: Record<string, unknown> = { isAvailable: true };

  if (category) {
    where.category = { slug: category };
  }

  if (query) {
    where.OR = [
      { name: { contains: query } },
      { description: { contains: query } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    include: { category: true },
    orderBy: { name: "asc" },
    take: 20,
  });

  return JSON.stringify(
    products.map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: p.price,
      category: p.category.name,
      description: p.description,
      allergens: p.allergens,
      calories: p.calories,
    }))
  );
}

async function getProductDetails(input: Record<string, unknown>): Promise<string> {
  const { slug } = input as { slug: string };

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { category: true },
  });

  if (!product) {
    return JSON.stringify({ error: "Product not found" });
  }

  return JSON.stringify({
    id: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    category: product.category.name,
    description: product.description,
    allergens: product.allergens,
    calories: product.calories,
    isAvailable: product.isAvailable,
  });
}

async function addToCart(input: Record<string, unknown>): Promise<string> {
  const { productId, productName, price, quantity = 1, customizations } = input as {
    productId: string;
    productName: string;
    price: number;
    quantity?: number;
    customizations?: string;
  };

  // Return cart action for client-side handling
  return JSON.stringify({
    action: "ADD_TO_CART",
    item: { productId, productName, price, quantity, customizations },
    message: `Added ${quantity}x ${productName} ($${price.toFixed(2)} each) to your cart.`,
  });
}

async function viewCart(): Promise<string> {
  // Cart is client-side, return instruction
  return JSON.stringify({
    action: "VIEW_CART",
    message: "Let me check your cart for you.",
  });
}

async function removeFromCart(input: Record<string, unknown>): Promise<string> {
  const { itemId } = input as { itemId: string };
  return JSON.stringify({
    action: "REMOVE_FROM_CART",
    itemId,
    message: "Item removed from your cart.",
  });
}

async function getOrderStatus(input: Record<string, unknown>): Promise<string> {
  const { orderId } = input as { orderId: string };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: true } },
    },
  });

  if (!order) {
    // Try partial match
    const orders = await prisma.order.findMany({
      where: { id: { contains: orderId } },
      include: { items: { include: { product: true } } },
      take: 1,
    });

    if (orders.length === 0) {
      return JSON.stringify({ error: "Order not found. Please check the order ID." });
    }

    const o = orders[0];
    return JSON.stringify({
      orderId: o.id,
      status: o.status,
      total: o.total,
      items: o.items.map((i) => ({ name: i.product.name, quantity: i.quantity })),
      createdAt: o.createdAt,
    });
  }

  return JSON.stringify({
    orderId: order.id,
    status: order.status,
    total: order.total,
    items: order.items.map((i) => ({ name: i.product.name, quantity: i.quantity })),
    createdAt: order.createdAt,
  });
}

async function getOrderHistory(input: Record<string, unknown>): Promise<string> {
  const { userId } = input as { userId?: string };

  if (!userId) {
    return JSON.stringify({
      error: "Please sign in to view your order history.",
    });
  }

  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: { include: { product: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return JSON.stringify(
    orders.map((o) => ({
      orderId: o.id,
      status: o.status,
      total: o.total,
      items: o.items.map((i) => ({
        name: i.product.name,
        quantity: i.quantity,
        price: i.price,
      })),
      createdAt: o.createdAt,
    }))
  );
}

async function reorderPrevious(input: Record<string, unknown>): Promise<string> {
  const { orderId } = input as { orderId: string };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: true } },
    },
  });

  if (!order) {
    return JSON.stringify({ error: "Order not found" });
  }

  const cartItems = order.items.map((item) => ({
    productId: item.productId,
    productName: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
    customizations: item.customizations,
  }));

  return JSON.stringify({
    action: "REORDER",
    items: cartItems,
    message: `Added ${cartItems.length} items from your previous order to the cart.`,
  });
}

async function saveFavorite(input: Record<string, unknown>): Promise<string> {
  const { name, items, userId } = input as {
    name: string;
    items: string;
    userId?: string;
  };

  if (!userId) {
    return JSON.stringify({
      error: "Please sign in to save favorites.",
    });
  }

  const favorite = await prisma.favoriteOrder.create({
    data: { userId, name, items },
  });

  return JSON.stringify({
    id: favorite.id,
    name: favorite.name,
    message: `Saved "${name}" as a favorite order!`,
  });
}

async function getFavorites(input: Record<string, unknown>): Promise<string> {
  const { userId } = input as { userId?: string };

  if (!userId) {
    return JSON.stringify({
      error: "Please sign in to view favorites.",
    });
  }

  const favorites = await prisma.favoriteOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return JSON.stringify(
    favorites.map((f) => ({
      id: f.id,
      name: f.name,
      items: JSON.parse(f.items),
      createdAt: f.createdAt,
    }))
  );
}

async function searchFaq(input: Record<string, unknown>): Promise<string> {
  const { query } = input as { query: string };

  const faqs = await prisma.fAQ.findMany({
    where: {
      OR: [
        { question: { contains: query } },
        { answer: { contains: query } },
        { category: { contains: query } },
      ],
    },
    take: 5,
  });

  if (faqs.length === 0) {
    // Return all FAQs if no match
    const allFaqs = await prisma.fAQ.findMany({
      orderBy: { sortOrder: "asc" },
      take: 5,
    });
    return JSON.stringify(allFaqs.map((f) => ({ question: f.question, answer: f.answer })));
  }

  return JSON.stringify(faqs.map((f) => ({ question: f.question, answer: f.answer })));
}

async function getStoreInfo(): Promise<string> {
  return JSON.stringify(STORE_INFO);
}

async function escalateToHuman(input: Record<string, unknown>): Promise<string> {
  const { subject, description, category, priority = "medium" } = input as {
    subject: string;
    description: string;
    category: string;
    priority?: string;
  };

  // Create a support ticket (using a placeholder user for now)
  const ticket = await prisma.supportTicket.create({
    data: {
      userId: "system",
      subject,
      description,
      category,
      priority,
      aiSummary: description,
    },
  });

  return JSON.stringify({
    ticketId: ticket.id,
    message: `I've created support ticket #${ticket.id.slice(-6).toUpperCase()}. Our team typically responds within 2 hours during business hours. They'll have the full context of our conversation.`,
  });
}

async function requestRefund(input: Record<string, unknown>): Promise<string> {
  const { orderId, reason } = input as { orderId: string; reason: string };

  const order = await prisma.order.findUnique({
    where: { id: orderId },
  });

  if (!order) {
    return JSON.stringify({ error: "Order not found" });
  }

  // Create a support ticket for the refund
  const ticket = await prisma.supportTicket.create({
    data: {
      userId: order.userId,
      subject: `Refund request for order #${orderId.slice(-6).toUpperCase()}`,
      description: `Reason: ${reason}\nOrder total: $${order.total.toFixed(2)}`,
      category: "billing",
      priority: "high",
      aiSummary: `Customer requesting refund for order ${orderId}. Reason: ${reason}`,
    },
  });

  return JSON.stringify({
    ticketId: ticket.id,
    message: `I've submitted your refund request (ticket #${ticket.id.slice(-6).toUpperCase()}). Our team will review it and process the refund within 1-3 business days.`,
  });
}
