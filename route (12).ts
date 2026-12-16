import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ title: z.string().min(2).max(160), slug: z.string().regex(/^[a-z0-9-]+$/), summary: z.string().max(1000).default(""), body: z.string().max(10000).default(""), status: z.enum(["draft","published","archived"]), pinned: z.boolean().default(false) });

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "content.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ items: await prisma.announcement.findMany({ orderBy: { createdAt: "desc" }, take: 100 }) });
}
export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "content.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  const item = await prisma.announcement.create({ data: { ...parsed.data, publishedAt: parsed.data.status === "published" ? new Date() : null } });
  await prisma.auditLog.create({ data: { userId: user.id, action: "CREATE", entityType: "Announcement", entityId: item.id } });
  return NextResponse.json({ item }, { status: 201 });
}
