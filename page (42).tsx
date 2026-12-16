import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { FloatingAssistant } from "@/components/floating-assistant";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let works: Awaited<ReturnType<typeof prisma.work.findMany>> = [];
  let announcements: Awaited<ReturnType<typeof prisma.announcement.findMany>> = [];
  try {
    works = await prisma.work.findMany({ where: { status: "published" }, orderBy: [{ featured: "desc" }, { sortOrder: "asc" }], take: 6 });
    announcements = await prisma.announcement.findMany({ where: { status: "published" }, orderBy: [{ pinned: "desc" }, { publishedAt: "desc" }], take: 4 });
  } catch {
    // The first startup remains viewable before PostgreSQL is configured.
  }

  return (
    <>
      <PublicHeader />
      <main>
        <section className="container" style={{ minHeight: "70vh", display: "grid", alignContent: "center", paddingBlock: "7rem" }}>
          <p className="eyebrow">هنر، تصویر و روایت</p>
          <h1 style={{ maxWidth: 820, margin: "12px 0", fontSize: "clamp(2.5rem, 8vw, 5.8rem)", lineHeight: 1.05 }}>گروه هنر رسانه‌ای اصفیاء</h1>
          <p className="muted" style={{ maxWidth: 620, fontSize: "clamp(1rem, 2vw, 1.25rem)" }}>
            جایگاه رسمی آثار و روایت‌های تولیدی گروه — محتوای نهایی پس از تأیید در پنل مدیریت نمایش داده می‌شود.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 22, flexWrap: "wrap" }}>
            <Link className="btn btn-primary" href="/works">نمایش آثار</Link>
            <Link className="btn btn-secondary" href="/collaborate">فرصت همکاری</Link>
          </div>
        </section>

        <section className="container" style={{ paddingBlock: "4rem" }}>
          <p className="eyebrow">گزیده آثار</p>
          <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}>آثار منتخب</h2>
          {works.length ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 16 }}>
              {works.map((work) => (
                <Link key={work.id} href={`/works/${work.slug}`} className="card" style={{ minHeight: 220, padding: 22, display: "flex", flexDirection: "column", justifyContent: "end" }}>
                  <h3>{work.title}</h3>
                  <p className="muted">{work.summary || "توضیح اثر هنوز وارد نشده است."}</p>
                </Link>
              ))}
            </div>
          ) : <div className="empty-state">هنوز اثر منتشرشده‌ای ثبت نشده است. <br /> این محل برای آثار تأییدشده کارفرما در نظر گرفته شده است.</div>}
        </section>

        <section className="container" style={{ paddingBlock: "4rem" }}>
          <p className="eyebrow">درباره اصفیاء</p>
          <div className="card" style={{ padding: "clamp(24px,5vw,56px)" }}>
            <h2>مأموریت و هویت</h2>
            <p className="muted" style={{ maxWidth: 760 }}>متن رسمی معرفی، مأموریت و ارزش‌های گروه پس از تأیید کارفرما وارد این بخش می‌شود. در نسخه فعلی هیچ ادعای بی‌منبعی ارائه نمی‌شود.</p>
          </div>
        </section>

        <section className="container" style={{ paddingBlock: "4rem" }}>
          <p className="eyebrow">اطلاعیه‌ها</p>
          <h2>آخرین خبرها</h2>
          {announcements.length ? (
            announcements.map((item) => <Link className="card" style={{ display: "block", padding: 20, marginBottom: 10 }} key={item.id} href={`/announcements/${item.slug}`}><strong>{item.title}</strong></Link>)
          ) : <div className="empty-state">اطلاعیه رسمی منتشر نشده است.</div>}
        </section>
      </main>
      <footer className="container" style={{ borderTop: "1px solid rgba(255,255,255,.08)", paddingBlock: 28, marginTop: 50 }}>
        <p className="muted">© {new Date().getFullYear()} گروه هنر رسانه‌ای اصفیاء</p>
        <div style={{ display: "flex", gap: 18, fontSize: 14 }}>
          <Link href="/privacy">حریم خصوصی</Link>
          <Link href="/terms">شرایط استفاده</Link>
          <Link href="/admin/login">ورود مدیران</Link>
        </div>
      </footer>
      <FloatingAssistant />
    </>
  );
}
