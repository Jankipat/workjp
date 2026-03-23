import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const faqs = await prisma.fAQ.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return NextResponse.json(faqs);
}
