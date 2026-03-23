import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: { product: true },
      },
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Return the items in a format suitable for adding to the cart
  const cartItems = order.items.map((item) => ({
    productId: item.productId,
    productName: item.product.name,
    price: item.product.price, // Use current price
    quantity: item.quantity,
    customizations: item.customizations,
  }));

  return NextResponse.json({ items: cartItems });
}
