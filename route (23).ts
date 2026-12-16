import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await authorizeRequest(request, "document.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const document = await prisma.knowledgeDocument.findUnique({ where: { id } });
  if (!document) return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  const parsed = z.object({ acknowledged: z.literal(true) }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "APPROVAL_REQUIRED" }, { status: 400 });
  await prisma.knowledgeDocument.update({ where: { id }, data: { status: "approved", approvedAt: new Date() } });
  await prisma.auditLog.create({ data: { userId: user.id, action: "APPROVE_DOCUMENT", entityType: "KnowledgeDocument", entityId: id } });
  return NextResponse.json({ ok: true, status: "approved" });
}
