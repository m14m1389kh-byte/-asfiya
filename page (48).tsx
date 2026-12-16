import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function WorksPage() {
  let works: Awaited<ReturnType<typeof prisma.work.findMany>> = [];
  try { works = await prisma.work.findMany({ where: { status: "published" }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { publishedAt: "desc" }] }); } catch {}
  return (
    <>
      <PublicHeader />
      <main className="container" style={{ paddingBlock: "5rem" }}>
        <p className="eyebrow">فهرست آثار</p>
        <h1>آثار اصفیاء</h1>
        <form action="/search" style={{ display: "flex", maxWidth: 620, gap: 8 }}>
          <input name="q" aria-label="جست‌وجو در آثار" placeholder="جست‌وجو در آثار و محتوا" style={{ flex: 1, borderRadius: 999, border: "1px solid rgba(255,255,255,.12)", background: "#0d0e12", color: "white", padding: "12px 16px" }} />
          <button className="btn btn-primary" type="submit">جست‌وجو</button>
        </form>
        {works.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16, marginTop: 28 }}>
          {works.map((work) => <Link key={work.id} href={`/works/${work.slug}`} className="card" style={{ padding: 22, minHeight: 180 }}><h2 style={{ fontSize: 20 }}>{work.title}</h2><p className="muted">{work.summary}</p></Link>)}
        </div> : <div className="empty-state" style={{ marginTop: 28 }}>هنوز اثر منتشرشده‌ای ثبت نشده است.</div>}
      </main>
    </>
  );
}
