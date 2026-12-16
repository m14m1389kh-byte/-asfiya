import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function BackstagePage() {
  let items: Awaited<ReturnType<typeof prisma.backstageItem.findMany>> = [];
  try { items = await prisma.backstageItem.findMany({ where: { status: "published" }, orderBy: { publishedAt: "desc" } }); } catch {}
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">پشت‌صحنه</p><h1>روند تولید</h1>{items.length ? <div style={{ display: "grid", gap: 16 }}>{items.map((item) => <article className="card" key={item.id} style={{ padding: 22 }}><h2 style={{ fontSize: 20 }}>{item.title}</h2><p className="muted">{item.summary}</p></article>)}</div> : <div className="empty-state">محتوای پشت‌صحنه‌ای منتشر نشده است.</div>}</main></>;
}
