"use client";

import { useEffect, useState } from "react";

type Entry={id:string;question:string;variants:string[];keywords:string[];answer:string;status:"draft"|"published"|"archived";language:"fa"|"en"|"ar"};
type ImportPreviewRow={valid:boolean;data:Entry|null;errors:string[]};

export default function AdminAssistantPage(){
  const [entries,setEntries]=useState<Entry[]>([]);
  const [editing,setEditing]=useState<Entry|null>(null);
  const [testMessage,setTestMessage]=useState("");
  const [testResult,setTestResult]=useState("");
  const [busy,setBusy]=useState(false);
  const [importPreview,setImportPreview]=useState<{preview:ImportPreviewRow[];summary:{total:number;valid:number;invalid:number;duplicates:number}}|null>(null);

  async function load(){const response=await fetch("/api/admin/assistant/entries");if(response.ok)setEntries((await response.json()).items)}
  useEffect(()=>{void load()},[]);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);const form=new FormData(event.currentTarget);
    const payload={question:form.get("question"),variants:String(form.get("variants")??"").split("|").map(v=>v.trim()).filter(Boolean),keywords:String(form.get("keywords")??"").split("|").map(v=>v.trim()).filter(Boolean),answer:form.get("answer"),language:form.get("language"),status:form.get("status")};
    const response=editing
      ? await fetch(`/api/admin/assistant/entries/${editing.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)})
      : await fetch("/api/admin/assistant/entries",{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)});
    setBusy(false);if(response.ok){setEditing(null);await load()}
  }
  async function setStatus(entry:Entry,status:"draft"|"published"|"archived"){
    setBusy(true);const response=await fetch(`/api/admin/assistant/entries/${entry.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify({status})});setBusy(false);if(response.ok)await load();
  }
  async function remove(entry:Entry){if(!window.confirm(`پرسش «${entry.question}» حذف شود؟`))return;setBusy(true);const response=await fetch(`/api/admin/assistant/entries/${entry.id}`,{method:"DELETE"});setBusy(false);if(response.ok)await load()}
  async function test(){const response=await fetch("/api/admin/assistant/test",{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify({message:testMessage,language:"fa"})});setTestResult(JSON.stringify(await response.json(),null,2))}
  async function previewImport(event:React.FormEvent<HTMLFormElement>){event.preventDefault();setBusy(true);const form=new FormData(event.currentTarget);const response=await fetch("/api/admin/assistant/import/preview",{method:"POST",body:form});setBusy(false);if(response.ok)setImportPreview(await response.json())}
  async function approveImport(){const rows=importPreview?.preview.filter(row=>row.valid).map(row=>row.data).filter((row):row is Entry=>Boolean(row))??[];if(!rows.length)return;setBusy(true);const response=await fetch("/api/admin/assistant/import/approve",{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify({rows:rows.map(({question,answer,variants,keywords,language})=>({question,answer,variants,keywords,language}))})});setBusy(false);if(response.ok){setImportPreview(null);await load()}}

  return (
    <>
      <p className="eyebrow">بانک دانش غیرمولد</p><h1>دستیار اصفیاء</h1>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:16}}>
        <form key={editing?.id??"new"} onSubmit={submit} className="card" style={{display:"grid",gap:10,padding:18}}>
          <div className="field"><label>پرسش اصلی</label><input name="question" defaultValue={editing?.question??""} required/></div>
          <div className="field"><label>عبارات جایگزین |</label><input name="variants" defaultValue={editing?.variants.join("|")??""}/></div>
          <div className="field"><label>کلیدواژه‌ها |</label><input name="keywords" defaultValue={editing?.keywords.join("|")??""}/></div>
          <div className="field"><label>پاسخ تأییدشده</label><textarea name="answer" defaultValue={editing?.answer??""} required/></div>
          <div className="field"><label>زبان</label><select name="language" defaultValue={editing?.language??"fa"}><option value="fa">فارسی</option><option value="en">English</option><option value="ar">العربية</option></select></div>
          <div className="field"><label>وضعیت</label><select name="status" defaultValue={editing?.status??"draft"}><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option><option value="archived">بایگانی‌شده</option></select></div>
          <div style={{display:"flex",gap:8}}><button className="btn btn-primary" disabled={busy}>{editing?"ذخیره تغییرات":"ثبت پرسش‌وپاسخ"}</button>{editing&&<button type="button" className="btn btn-secondary" onClick={()=>setEditing(null)}>لغو</button>}</div>
        </form>
        <section className="card" style={{padding:18}}><h2>آزمایش تطبیق</h2><div className="field"><label>پرسش آزمایشی</label><textarea value={testMessage} onChange={event=>setTestMessage(event.target.value)}/></div><button className="btn btn-secondary" style={{marginTop:10}} onClick={test} type="button">آزمایش</button><pre style={{whiteSpace:"pre-wrap",direction:"ltr",textAlign:"left",fontSize:12}}>{testResult}</pre></section>
      </div>
      <section className="card" style={{marginTop:18,padding:18}}><h2>ورود گروهی CSV/Excel</h2><form onSubmit={previewImport} style={{display:"flex",gap:8,alignItems:"center"}}><input type="file" name="file" accept=".csv,.xls,.xlsx" required/><button className="btn btn-secondary" disabled={busy}>پیش‌نمایش و اعتبارسنجی</button></form>{importPreview&&<div style={{marginTop:12}}><p>کل: {importPreview.summary.total} · معتبر: {importPreview.summary.valid} · نامعتبر: {importPreview.summary.invalid} · تکراری: {importPreview.summary.duplicates}</p><button className="btn btn-primary" onClick={approveImport} disabled={busy||importPreview.summary.valid===0}>تأیید واردسازی به‌عنوان پیش‌نویس</button></div>}</section>
      <section style={{marginTop:24}}><h2>سؤال‌ها</h2>{entries.map(entry=><article className="card" key={entry.id} style={{padding:14,marginTop:8,display:"flex",justifyContent:"space-between",gap:10}}>
        <div><strong>{entry.question}</strong><p className="muted" style={{margin:"4px 0"}}>{entry.answer}</p><small>{entry.language} · {entry.status}</small></div>
        <div style={{display:"flex",gap:6,alignItems:"start",flexWrap:"wrap"}}><button className="btn btn-secondary" type="button" onClick={()=>setEditing(entry)}>ویرایش</button>{entry.status!=="published"&&<button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>setStatus(entry,"published")}>انتشار</button>}{entry.status!=="archived"&&<button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>setStatus(entry,"archived")}>بایگانی</button>}<button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>remove(entry)}>حذف</button></div>
      </article>)}</section>
    </>
  );
}
