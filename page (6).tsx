import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  let counts = { works: 0, announcements: 0, requests: 0, assistant: 0 };
  let events: Awaited<ReturnType<typeof prisma.assistantEvent.findMany>> = [];
  try {
    const [works, announcements, requests, assistant] = await Promise.all([
      prisma.work.count(), prisma.announcement.count(), prisma.collaborationRequest.count({ where: { status: "new" } }), prisma.assistantEvent.count(),
    ]);
    counts = { works, announcements, requests, assistant };
    events = await prisma.assistantEvent.findMany({ orderBy: { createdAt: "desc" }, take: 8 });
  } catch {}
  return <><p className="eyebrow">داشبورد</p><h1>خلاصه وضعیت سایت</h1><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 12 }}>{[
    ["آثار", counts.works], ["اطلاعیه‌ها", counts.announcements], ["درخواست‌های جدید", counts.requests], ["رویدادهای دستیار", counts.assistant],
  ].map(([label, value]) => <article className="card" key={String(label)} style={{ padding: 18 }}><span className="muted">{label}</span><strong style={{ display: "block", fontSize: 32 }}>{String(value)}</strong></article>)}</div><section style={{ marginTop: 28 }}><h2>فعالیت‌های اخیر دستیار</h2>{events.length ? <div className="card" style={{ overflow: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse" }}><thead><tr>{["نتیجه","امتیاز","زمان"].map((h) => <th key={h} style={{ textAlign: "right", padding: 12, borderBottom: "1px solid rgba(255,255,255,.08)" }}>{h}</th>)}</tr></thead><tbody>{events.map((event) => <tr key={event.id}><td style={{ padding: 12 }}>{event.outcome}</td><td style={{ padding: 12 }}>{event.score?.toFixed(2) ?? "-"}</td><td style={{ padding: 12 }}>{event.createdAt.toLocaleString("fa-IR")}</td></tr>)}</tbody></table></div> : <div className="empty-state">رویدادی ثبت نشده است.</div>}</section></>;
}
