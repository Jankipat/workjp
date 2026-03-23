import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;

  if (!userId) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { subject, description, category, priority = "medium" } = await req.json();

  const ticket = await prisma.supportTicket.create({
    data: {
      userId,
      subject,
      description,
      category,
      priority,
    },
  });

  return NextResponse.json(ticket, { status: 201 });
}
