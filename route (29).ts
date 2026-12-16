import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  title: z.string().trim().min(2).max(160).optional(),
  slug: z.string().regex(/^[a-z0-9-]+$/).max(160).optional(),
  summary: z.string().max(1000).optional(),
  body: z.string().max(10000).optional(),
  status: z.enum(["draft","published","archived"]).optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{id:string}> }) {
  const user = await authorizeRequest(request, "content.*");
  if (!user) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error:"INVALID_INPUT", issues:parsed.error.flatten() }, { status:400 });
  const existing = await prisma.work.findUnique({ where:{id} });
  if (!existing) return NextResponse.json({ error:"NOT_FOUND" }, { status:404 });
  const item = await prisma.work.update({ where:{id}, data:{...parsed.data, publishedAt: parsed.data.status === "published" ? (existing.publishedAt ?? new Date()) : parsed.data.status ? null : existing.publishedAt } });
  await prisma.auditLog.create({ data:{ userId:user.id, action:"UPDATE", entityType:"Work", entityId:id } });
  return NextResponse.json({item});
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{id:string}> }) {
  const user = await authorizeRequest(request, "content.*");
  if (!user) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const { id } = await params;
  await prisma.work.delete({ where:{id} }).catch(() => null);
  await prisma.auditLog.create({ data:{ userId:user.id, action:"DELETE", entityType:"Work", entityId:id } });
  return NextResponse.json({ok:true});
}
