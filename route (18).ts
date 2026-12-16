import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "assistant.*")) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const from = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [totalMessages, outcomes, blockedSessions, documents] = await Promise.all([
    prisma.assistantEvent.count({ where:{ createdAt:{ gte:from } } }),
    prisma.assistantEvent.groupBy({ by:["outcome"], where:{ createdAt:{ gte:from } }, _count:{ _all:true } }),
    prisma.assistantBlock.count({ where:{ blockedUntil:{ gt:new Date() } } }),
    prisma.knowledgeDocument.groupBy({ by:["status"], _count:{ _all:true } }),
  ]);
  return NextResponse.json({
    periodDays:30,
    totalMessages,
    outcomes: outcomes.map((row) => ({ outcome:row.outcome, count:row._count._all })),
    blockedSessions,
    documents: documents.map((row) => ({ status:row.status, count:row._count._all })),
  });
}
