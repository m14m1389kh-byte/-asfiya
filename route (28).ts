import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({ displayName: z.string().min(2).max(120), roleLabel: z.string().max(120).default(""), biography: z.string().max(3000).default(""), specialties: z.array(z.string()).default([]), publicProfile: z.boolean().default(false), sortOrder: z.number().int().min(0).max(10000).default(0) });

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "content.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  return NextResponse.json({ items: await prisma.teamMember.findMany({ orderBy: { sortOrder: "asc" } }) });
}
export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "content.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  const item = await prisma.teamMember.create({ data: parsed.data });
  await prisma.auditLog.create({ data: { userId: user.id, action: "CREATE", entityType: "TeamMember", entityId: item.id } });
  return NextResponse.json({ item }, { status: 201 });
}
