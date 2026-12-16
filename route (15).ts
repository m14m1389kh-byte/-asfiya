import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  question: z.string().trim().min(2).max(500),
  variants: z.array(z.string().trim().min(1).max(500)).max(20).default([]),
  keywords: z.array(z.string().trim().min(1).max(100)).max(30).default([]),
  answer: z.string().trim().min(2).max(3000),
  language: z.enum(["fa", "en", "ar"]).default("fa"),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
});

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "assistant.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ items: await prisma.assistantEntry.findMany({ orderBy: { updatedAt: "desc" }, take: 200 }) });
}
export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "assistant.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT", issues: parsed.error.flatten() }, { status: 400 });
  const item = await prisma.assistantEntry.create({ data: parsed.data });
  await prisma.auditLog.create({ data: { userId: user.id, action: "CREATE", entityType: "AssistantEntry", entityId: item.id, details: { status: item.status } } });
  return NextResponse.json({ item }, { status: 201 });
}
