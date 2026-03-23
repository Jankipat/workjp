import Anthropic from "@anthropic-ai/sdk";

export const aiTools: Anthropic.Tool[] = [
  {
    name: "search_menu",
    description:
      "Search the menu for products. Can filter by category, search by name, or find items matching dietary needs.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string",
          description: "Search term to find products by name or description",
        },
        category: {
          type: "string",
          description:
            "Category slug to filter by: bagels, spreads, breakfast-sandwiches, deli-sandwiches, drinks, sides, catering",
        },
      },
    },
  },
  {
    name: "get_product_details",
    description:
      "Get full details for a specific product including description, price, allergens, and calories.",
    input_schema: {
      type: "object" as const,
      properties: {
        slug: {
          type: "string",
          description: "The product slug (URL-friendly name)",
        },
      },
      required: ["slug"],
    },
  },
  {
    name: "add_to_cart",
    description: "Add a product to the customer's cart.",
    input_schema: {
      type: "object" as const,
      properties: {
        productId: {
          type: "string",
          description: "The product ID to add",
        },
        productName: {
          type: "string",
          description: "The product name for display",
        },
        price: {
          type: "number",
          description: "The product price",
        },
        quantity: {
          type: "number",
          description: "Quantity to add (default 1)",
        },
        customizations: {
          type: "string",
          description: "Any customizations (e.g., toasted, extra spread)",
        },
      },
      required: ["productId", "productName", "price"],
    },
  },
  {
    name: "view_cart",
    description: "View the current contents of the customer's shopping cart.",
    input_schema: {
      type: "object" as const,
      properties: {},
    },
  },
  {
    name: "remove_from_cart",
    description: "Remove an item from the cart by its cart item ID.",
    input_schema: {
      type: "object" as const,
      properties: {
        itemId: {
          type: "string",
          description: "The cart item ID to remove",
        },
      },
      required: ["itemId"],
    },
  },
  {
    name: "get_order_status",
    description:
      "Look up the current status of an order by order ID.",
    input_schema: {
      type: "object" as const,
      properties: {
        orderId: {
          type: "string",
          description: "The order ID to look up",
        },
      },
      required: ["orderId"],
    },
  },
  {
    name: "get_order_history",
    description:
      "Get the customer's recent order history. Returns the last 10 orders.",
    input_schema: {
      type: "object" as const,
      properties: {
        userId: {
          type: "string",
          description: "The user ID to get orders for",
        },
      },
    },
  },
  {
    name: "reorder_previous",
    description:
      "Clone items from a previous order into the cart for quick reordering.",
    input_schema: {
      type: "object" as const,
      properties: {
        orderId: {
          type: "string",
          description: "The order ID to reorder from",
        },
      },
      required: ["orderId"],
    },
  },
  {
    name: "save_favorite",
    description:
      "Save the current cart items or a specific order as a favorite with a custom name.",
    input_schema: {
      type: "object" as const,
      properties: {
        name: {
          type: "string",
          description:
            'A friendly name for the favorite (e.g., "My usual breakfast")',
        },
        items: {
          type: "string",
          description: "JSON array of items to save as favorite",
        },
        userId: {
          type: "string",
          description: "The user ID",
        },
      },
      required: ["name", "items"],
    },
  },
  {
    name: "get_favorites",
    description: "Get the customer's saved favorite orders.",
    input_schema: {
      type: "object" as const,
      properties: {
        userId: {
          type: "string",
          description: "The user ID",
        },
      },
    },
  },
  {
    name: "search_faq",
    description:
      "Search the FAQ database for answers to common questions about the store, menu, allergens, ordering, etc.",
    input_schema: {
      type: "object" as const,
      properties: {
        query: {
          type: "string",
          description: "The question or topic to search for",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "get_store_info",
    description:
      "Get store information including hours, location, and contact details.",
    input_schema: {
      type: "object" as const,
      properties: {},
    },
  },
  {
    name: "escalate_to_human",
    description:
      "Create a support ticket to escalate the conversation to a human agent. Use this when you cannot resolve the customer's issue.",
    input_schema: {
      type: "object" as const,
      properties: {
        subject: {
          type: "string",
          description: "Brief subject of the issue",
        },
        description: {
          type: "string",
          description: "Detailed description of the customer's issue",
        },
        category: {
          type: "string",
          enum: ["billing", "order-issue", "complaint", "general"],
          description: "Category of the support request",
        },
        priority: {
          type: "string",
          enum: ["low", "medium", "high"],
          description: "Priority level",
        },
      },
      required: ["subject", "description", "category"],
    },
  },
  {
    name: "request_refund",
    description: "Initiate a refund request for an order.",
    input_schema: {
      type: "object" as const,
      properties: {
        orderId: {
          type: "string",
          description: "The order ID to request a refund for",
        },
        reason: {
          type: "string",
          description: "The reason for the refund request",
        },
      },
      required: ["orderId", "reason"],
    },
  },
];
