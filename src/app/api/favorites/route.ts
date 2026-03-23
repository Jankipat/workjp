import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) {
    return NextResponse.json([]);
  }

  const favorites = await prisma.favoriteOrder.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    favorites.map((f) => ({
      id: f.id,
      name: f.name,
      items: JSON.parse(f.items),
      createdAt: f.createdAt,
    }))
  );
}

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { name, items } = await req.json();

  const favorite = await prisma.favoriteOrder.create({
    data: {
      userId,
      name,
      items: JSON.stringify(items),
    },
  });

  return NextResponse.json(favorite, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "ID required" }, { status: 400 });
  }

  await prisma.favoriteOrder.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
