"use client";

import { useEffect, useState } from "react";

type Work = { id: string; title: string; slug: string; summary: string; status: "draft"|"published"|"archived"; featured: boolean };

export default function AdminWorksPage() {
  const [works, setWorks] = useState<Work[]>([]);
  const [editing, setEditing] = useState<Work | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    const response = await fetch("/api/admin/works");
    if (response.ok) setWorks((await response.json()).items);
  }
  useEffect(() => { void load(); }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = {
      title: form.get("title"),
      slug: form.get("slug"),
      summary: form.get("summary"),
      status: form.get("status"),
      featured: form.get("featured") === "on",
    };
    const response = editing
      ? await fetch(`/api/admin/works/${editing.id}`, { method:"PATCH", headers:{ "content-type":"application/json" }, body:JSON.stringify(payload) })
      : await fetch("/api/admin/works", { method:"POST", headers:{ "content-type":"application/json" }, body:JSON.stringify(payload) });
    setBusy(false);
    if (response.ok) { setEditing(null); await load(); }
  }

  async function remove(work: Work) {
    if (!window.confirm(`اثر «${work.title}» حذف شود؟ این عملیات قابل بازگشت نیست.`)) return;
    setBusy(true);
    const response = await fetch(`/api/admin/works/${work.id}`, { method:"DELETE" });
    setBusy(false);
    if (response.ok) await load();
  }

  async function archive(work: Work) {
    setBusy(true);
    const response = await fetch(`/api/admin/works/${work.id}`, {
      method:"PATCH",
      headers:{ "content-type":"application/json" },
      body:JSON.stringify({ status:"archived" }),
    });
    setBusy(false);
    if (response.ok) await load();
  }

  return (
    <>
      <p className="eyebrow">مدیریت محتوایی</p>
      <h1>آثار</h1>
      <form key={editing?.id ?? "new"} onSubmit={submit} className="card" style={{ display:"grid", gap:12, padding:20, gridTemplateColumns:"repeat(auto-fit,minmax(180px,1fr))" }}>
        <div className="field"><label>عنوان</label><input name="title" defaultValue={editing?.title ?? ""} required /></div>
        <div className="field"><label>شناسه URL</label><input name="slug" defaultValue={editing?.slug ?? ""} required pattern="[a-z0-9-]+" /></div>
        <div className="field"><label>خلاصه</label><input name="summary" defaultValue={editing?.summary ?? ""} /></div>
        <div className="field"><label>وضعیت</label><select name="status" defaultValue={editing?.status ?? "draft"}><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option><option value="archived">بایگانی‌شده</option></select></div>
        <label style={{ alignSelf:"end" }}><input type="checkbox" name="featured" defaultChecked={editing?.featured ?? false} /> اثر ویژه</label>
        <div style={{ display:"flex", gap:8, alignSelf:"end" }}>
          <button className="btn btn-primary" disabled={busy} type="submit">{editing ? "ذخیره تغییرات" : "ثبت اثر"}</button>
          {editing && <button className="btn btn-secondary" type="button" onClick={() => setEditing(null)}>لغو</button>}
        </div>
      </form>
      <div className="card" style={{ marginTop:18, overflow:"auto" }}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead><tr>{["عنوان","وضعیت","ویژه","عملیات"].map((header)=><th key={header} style={{ textAlign:"right", padding:12 }}>{header}</th>)}</tr></thead>
          <tbody>{works.map((work)=><tr key={work.id}>
            <td style={{ padding:12 }}>{work.title}</td><td style={{ padding:12 }}>{work.status}</td><td style={{ padding:12 }}>{work.featured?"بله":"خیر"}</td>
            <td style={{ padding:12, display:"flex", gap:6 }}>
              <button className="btn btn-secondary" type="button" onClick={() => setEditing(work)}>ویرایش</button>
              {work.status !== "archived" && <button className="btn btn-secondary" type="button" disabled={busy} onClick={() => archive(work)}>بایگانی</button>}
              <button className="btn btn-secondary" type="button" disabled={busy} onClick={() => remove(work)}>حذف</button>
            </td>
          </tr>)}</tbody>
        </table>
      </div>
    </>
  );
}
