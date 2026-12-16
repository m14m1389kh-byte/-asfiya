import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "collaboration.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ items: await prisma.collaborationRequest.findMany({ orderBy: { createdAt: "desc" }, take: 200 }) });
}
