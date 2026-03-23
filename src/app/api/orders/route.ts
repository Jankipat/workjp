import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId },
    include: {
      items: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, subtotal, tax, total, notes, customerEmail } = body;

    // Find or create user by email
    let user = await prisma.user.findUnique({
      where: { email: customerEmail },
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          email: customerEmail,
          name: body.customerName || "Guest",
          passwordHash: "guest-no-password",
          phone: body.customerPhone,
        },
      });
    }

    const order = await prisma.order.create({
      data: {
        userId: user.id,
        status: "confirmed",
        subtotal,
        tax,
        total,
        notes,
        items: {
          create: items.map((item: { productId: string; quantity: number; price: number; customizations?: string }) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            customizations: item.customizations,
          })),
        },
      },
      include: {
        items: {
          include: { product: true },
        },
      },
    });

    // Set cookie so user can see their orders
    const response = NextResponse.json(order, { status: 201 });
    response.cookies.set("userId", user.id, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Order creation error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
