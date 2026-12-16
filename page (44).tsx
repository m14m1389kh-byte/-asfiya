import { PublicHeader } from "@/components/public-header";

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  let results: Array<{ type: string; title: string; summary: string; url: string }> = [];
  if (q) {
    try {
      const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
      const response = await fetch(`${base}/api/public/search?q=${encodeURIComponent(q)}`, { cache: "no-store" });
      if (response.ok) results = (await response.json()).results ?? [];
    } catch {}
  }
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">جست‌وجو</p><h1>نتایج جست‌وجو</h1><form action="/search" style={{ display: "flex", gap: 8, maxWidth: 620 }}><input name="q" defaultValue={q} aria-label="عبارت جست‌وجو" style={{ flex: 1, borderRadius: 999, border: "1px solid rgba(255,255,255,.12)", background: "#0d0e12", color: "white", padding: "12px 16px" }} /><button className="btn btn-primary">جست‌وجو</button></form>{q ? (results.length ? <div style={{ display: "grid", gap: 10, marginTop: 28 }}>{results.map((result) => <a className="card" href={result.url} key={`${result.type}-${result.url}`} style={{ display: "block", padding: 20 }}><strong>{result.title}</strong><p className="muted">{result.summary}</p></a>)}</div> : <div className="empty-state" style={{ marginTop: 28 }}>نتیجه‌ای یافت نشد.</div>) : null}</main></>;
}
