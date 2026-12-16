"use client";

import { useEffect, useState } from "react";

type DocumentItem = { id:string; originalName:string; status:string; extractedPreview:string|null; processingError:string|null };

export default function AdminDocumentsPage() {
  const [items,setItems]=useState<DocumentItem[]>([]);
  const [busy,setBusy]=useState(false);
  async function load(){const r=await fetch("/api/admin/documents");if(r.ok)setItems((await r.json()).items);}
 useEffect(()=>{void load()},[]);
 async function upload(e:React.FormEvent<HTMLFormElement>){e.preventDefault();setBusy(true);const form=new FormData(e.currentTarget);const r=await fetch("/api/admin/documents",{method:"POST",body:form});setBusy(false);if(r.ok){e.currentTarget.reset();await load();}}
 async function process(id:string){setBusy(true);await fetch(`/api/admin/documents/${id}/process`,{method:"POST"});setBusy(false);await load();}
 async function approve(id:string){setBusy(true);await fetch(`/api/admin/documents/${id}/approve`,{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify({acknowledged:true})});setBusy(false);await load();}
 return <><p className="eyebrow">پردازش اسناد دانش</p><h1>اسناد</h1><form onSubmit={upload} className="card" style={{ display:"flex",gap:10,padding:18,alignItems:"center" }}><input type="file" name="file" accept=".pdf,.docx,.txt,.md,.xls,.xlsx,.csv,.ppt,.pptx,.jpg,.jpeg,.png,.webp" required /><button className="btn btn-primary" disabled={busy}>بارگذاری برای بررسی</button></form><div style={{ display:"grid",gap:10,marginTop:18 }}>{items.map((item)=><article className="card" key={item.id} style={{padding:18}}><strong>{item.originalName}</strong><p className="muted">وضعیت: {item.status}</p>{item.processingError&&<p style={{color:"#ff9aa6"}}>{item.processingError}</p>}{item.extractedPreview&&<pre style={{whiteSpace:"pre-wrap",maxHeight:220,overflow:"auto",border:"1px solid rgba(255,255,255,.08)",padding:12}}>{item.extractedPreview}</pre>}<div style={{display:"flex",gap:8}}>{item.status==="uploaded"&&<button className="btn btn-secondary" disabled={busy} onClick={()=>process(item.id)}>استخراج پیش‌نمایش</button>}{item.status==="review_ready"&&<button className="btn btn-primary" disabled={busy} onClick={()=>approve(item.id)}>تأیید و بایگانی دانش تجمیعی</button>}</div></article>)}</div></>;
}
