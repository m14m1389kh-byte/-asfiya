import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  rows: z.array(z.object({
    question: z.string().min(2).max(500),
    answer: z.string().min(2).max(3000),
    variants: z.array(z.string()).default([]),
    keywords: z.array(z.string()).default([]),
    language: z.enum(["fa","en","ar"]).default("fa"),
  })).min(1).max(500),
});

export async function POST(request: NextRequest) {
  const user = await authorizeRequest(request, "assistant.*");
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });

  let inserted = 0;
  let duplicates = 0;
  for (const row of parsed.data.rows) {
    const existing = await prisma.assistantEntry.findFirst({ where: { question: row.question, language: row.language } });
    if (existing) { duplicates++; continue; }
    await prisma.assistantEntry.create({
      data: { ...row, status: "draft", sourceLabel: "ورود گروهی — منتظر تأیید مدیر" },
    });
    inserted++;
  }
  await prisma.auditLog.create({ data: { userId: user.id, action: "IMPORT_PREVIEW_APPROVED", entityType: "AssistantEntry", details: { inserted, duplicates } } });
  return NextResponse.json({ inserted, duplicates, active: 0 });
}
