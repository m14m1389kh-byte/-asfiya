import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizePersian } from "@/lib/assistant";

export async function GET(request: NextRequest) {
  const q = normalizePersian(request.nextUrl.searchParams.get("q") ?? "").slice(0, 100);
  if (!q) return NextResponse.json({ query: "", results: [] });
  try {
    const [works, announcements] = await Promise.all([
      prisma.work.findMany({ where: { status: "published" }, select: { id: true, title: true, summary: true, slug: true } }),
      prisma.announcement.findMany({ where: { status: "published" }, select: { id: true, title: true, summary: true, slug: true } }),
    ]);
    const score = (text: string) => normalizePersian(text).includes(q) ? 2 : q.split(" ").filter((term) => normalizePersian(text).includes(term)).length;
    const results = [
      ...works.map((item) => ({ type: "work", title: item.title, summary: item.summary, url: `/works/${item.slug}`, score: score(`${item.title} ${item.summary}`) })),
      ...announcements.map((item) => ({ type: "announcement", title: item.title, summary: item.summary, url: `/announcements/${item.slug}`, score: score(`${item.title} ${item.summary}`) })),
    ].filter((item) => item.score > 0).sort((a, b) => b.score - a.score).slice(0, 20);
    return NextResponse.json({ query: q, results });
  } catch {
    return NextResponse.json({ query: q, results: [], unavailable: true });
  }
}
