import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { matchAssistantQuestion } from "@/lib/assistant";

export async function POST(request: NextRequest) {
  if (!await authorizeRequest(request, "assistant.*")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = z.object({ message: z.string().min(2).max(500), language: z.enum(["fa","en","ar"]).default("fa") }).safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_INPUT" }, { status: 400 });
  const entries = await prisma.assistantEntry.findMany({ where: { status: "published", language: parsed.data.language } });
  const result = matchAssistantQuestion(parsed.data.message, entries);
  if (result.type === "answer") return NextResponse.json({ type: "answer", answer: result.entry.answer, score: result.score, reason: result.reason, entryId: result.entry.id });
  if (result.type === "ambiguous") return NextResponse.json({ type: "ambiguous", candidates: result.candidates.map((entry) => ({ id: entry.id, question: entry.question })), reason: result.reason });
  return NextResponse.json({ type: "no_match", reason: result.reason });
}
