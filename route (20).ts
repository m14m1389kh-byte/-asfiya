import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "assistant.*")) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const items = await prisma.assistantBlock.findMany({
    where:{ blockedUntil:{ gt:new Date() } },
    orderBy:{ updatedAt:"desc" },
    take:200,
  });
  return NextResponse.json({ items });
}
