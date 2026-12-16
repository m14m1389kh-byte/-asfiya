import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  title: z.string().trim().min(2).max(160),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(160),
  summary: z.string().max(1000).default(""),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().default(false),
});

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "content.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const items = await prisma.work.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "content.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT", issues: parsed.error.flatten() }, { status: 400 });
  try {
    const item = await prisma.work.create({
      data: {
        ...parsed.data,
        publishedAt: parsed.data.status === "published" ? new Date() : null,
      },
    });
    await prisma.auditLog.create({ data: { userId: user.id, action: "CREATE", entityType: "Work", entityId: item.id, details: { status: item.status } } });
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "CREATE_FAILED" }, { status: 409 });
  }
}
