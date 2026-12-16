import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { applyWarningState, createGuestSessionId, detectUnsafeOrOutOfScope, getSessionHash, matchAssistantQuestion } from "@/lib/assistant";
import { getSession } from "@/lib/auth";

const schema = z.object({ message: z.string().trim().min(2).max(500), language: z.enum(["fa", "en", "ar"]).default("fa") });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "پیام باید بین ۲ تا ۵۰۰ نویسه باشد.", code: "invalid_input" }, { status: 400 });

  const setting = await prisma.siteSetting.findUnique({ where: { key: "assistant_enabled" } }).catch(() => null);
  if (setting?.value === false) return NextResponse.json({ answer: "دستیار اصفیاء موقتاً غیرفعال است.", code: "disabled" }, { status: 503 });

  const rawSession = createGuestSessionId(request);
  const sessionHash = getSessionHash(rawSession);
  const admin = await getSession().catch(() => null);
  if (!admin) {
    const recentCount = await prisma.assistantEvent.count({
      where: { sessionHash, createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    }).catch(() => 0);
    const limitSetting = await prisma.siteSetting.findUnique({ where: { key: "assistant_daily_limit_guest" } }).catch(() => null);
    const limit = typeof limitSetting?.value === "number" ? limitSetting.value : 20;
    if (recentCount >= limit) {
      return NextResponse.json({ answer: "سقف پیام‌های دستیار برای این نشست امروز تمام شده است.", code: "rate_limited" }, { status: 429 });
    }
  }
  const block = await prisma.assistantBlock.findUnique({ where: { sessionHash } }).catch(() => null);
  if (block?.blockedUntil && block.blockedUntil > new Date()) {
    return NextResponse.json({ answer: "دسترسی این نشست به دستیار برای محدودیت‌های امنیتی مسدود شده است.", code: "blocked" }, { status: 429 });
  }

  if (detectUnsafeOrOutOfScope(parsed.data.message)) {
    const warningState = applyWarningState(block?.warnings ?? 0, 3);
    const warnings = warningState.warnings;
    await prisma.assistantBlock.upsert({
      where: { sessionHash },
      update: { warnings, blockedAt: warningState.blocked ? new Date() : null, blockedUntil: warningState.blockedUntil },
      create: { sessionHash, warnings, blockedAt: warningState.blocked ? new Date() : null, blockedUntil: warningState.blockedUntil },
    }).catch(() => null);
    await prisma.assistantEvent.create({ data: { sessionHash, queryHash: getSessionHash(parsed.data.message), outcome: "out_of_scope", language: parsed.data.language } }).catch(() => null);
    return NextResponse.json({
      answer: warnings >= 3 ? "پس از سه اخطار، دسترسی این نشست به دستیار برای ۲۴ ساعت مسدود شد." : "این دستیار فقط به اطلاعات عمومی و تأییدشده اصفیاء پاسخ می‌دهد.",
      code: warnings >= 3 ? "blocked" : "out_of_scope",
      warnings,
    }, { status: warnings >= 3 ? 429 : 200 });
  }

  const entries = await prisma.assistantEntry.findMany({ where: { status: "published", language: parsed.data.language } }).catch(() => []);
  const result = matchAssistantQuestion(parsed.data.message, entries);

  let answer = "در حال حاضر اطلاعات تأییدشده و کافی برای پاسخ به این پرسش در اختیار ندارم.";
  let outcome = "no_match";
  let matchedEntryId: string | undefined;
  let score: number | undefined;
  if (result.type === "answer") {
    answer = result.entry.answer;
    outcome = "matched";
    matchedEntryId = result.entry.id;
    score = result.score;
  } else if (result.type === "ambiguous") {
    answer = "پرسش شما چند معنا یا موضوع محتمل دارد. لطفاً موضوع را دقیق‌تر بیان کنید.";
    outcome = "ambiguous";
  }

  await prisma.assistantEvent.create({
    data: { sessionHash, queryText: parsed.data.message.slice(0, 500), queryHash: getSessionHash(parsed.data.message), outcome, language: parsed.data.language, matchedEntryId, score },
  }).catch(() => null);

  const response = NextResponse.json({ answer, code: outcome, score });
  if (!request.cookies.get("osafia_guest")) {
    response.cookies.set("osafia_guest", rawSession, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  return response;
}
