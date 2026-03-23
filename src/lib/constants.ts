export const STORE_INFO = {
  name: "Manhattan Bagel",
  tagline: "Fresh-Baked Bagels & More",
  phone: "(555) 123-4567",
  email: "hello@manhattanbagel.com",
  address: "123 Main Street, New York, NY 10001",
  hours: {
    weekday: "6:00 AM - 6:00 PM",
    saturday: "7:00 AM - 5:00 PM",
    sunday: "7:00 AM - 3:00 PM",
  },
  taxRate: 0.08875, // NYC tax rate
};

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
