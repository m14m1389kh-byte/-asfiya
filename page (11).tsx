import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage() {
  let items: Awaited<ReturnType<typeof prisma.announcement.findMany>> = [];
  try { items = await prisma.announcement.findMany({ where: { status: "published" }, orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }] }); } catch {}
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">اخبار و اطلاعیه‌ها</p><h1>اطلاعیه‌های رسمی</h1>{items.length ? items.map((item) => <Link key={item.id} href={`/announcements/${item.slug}`} className="card" style={{ display: "block", padding: 22, marginTop: 12 }}><h2 style={{ fontSize: 20, margin: 0 }}>{item.title}</h2><p className="muted">{item.summary}</p></Link>) : <div className="empty-state">اطلاعیه‌ای منتشر نشده است.</div>}</main></>;
}
