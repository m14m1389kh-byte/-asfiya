"use client";

import { useEffect, useState } from "react";

type Announcement = { id:string; title:string; slug:string; summary:string; body:string; status:"draft"|"published"|"archived"; pinned:boolean };

export default function AnnouncementsAdmin() {
  const [items,setItems]=useState<Announcement[]>([]);
  const [editing,setEditing]=useState<Announcement|null>(null);
  const [busy,setBusy]=useState(false);
  async function load(){const response=await fetch("/api/admin/announcements");if(response.ok)setItems((await response.json()).items)}
  useEffect(()=>{void load()},[]);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();setBusy(true);
    const form=new FormData(event.currentTarget);
    const payload={title:form.get("title"),slug:form.get("slug"),summary:form.get("summary"),body:form.get("body"),status:form.get("status"),pinned:form.get("pinned")==="on"};
    const response=editing
      ? await fetch(`/api/admin/announcements/${editing.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)})
      : await fetch("/api/admin/announcements",{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)});
    setBusy(false);if(response.ok){setEditing(null);await load()}
  }
  async function remove(item:Announcement){if(!window.confirm(`اطلاعیه «${item.title}» حذف شود؟`))return;setBusy(true);const response=await fetch(`/api/admin/announcements/${item.id}`,{method:"DELETE"});setBusy(false);if(response.ok)await load()}
  async function archive(item:Announcement){setBusy(true);const response=await fetch(`/api/admin/announcements/${item.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify({status:"archived"})});setBusy(false);if(response.ok)await load()}

  return (
    <>
      <p className="eyebrow">مدیریت محتوایی</p><h1>اطلاعیه‌ها</h1>
      <form key={editing?.id??"new"} onSubmit={submit} className="card" style={{display:"grid",gap:10,padding:18}}>
        <div className="field"><label>عنوان</label><input name="title" defaultValue={editing?.title??""} required/></div>
        <div className="field"><label>شناسه URL</label><input name="slug" defaultValue={editing?.slug??""} pattern="[a-z0-9-]+" required/></div>
        <div className="field"><label>خلاصه</label><input name="summary" defaultValue={editing?.summary??""}/></div>
        <div className="field"><label>متن</label><textarea name="body" defaultValue={editing?.body??""}/></div>
        <div className="field"><label>وضعیت</label><select name="status" defaultValue={editing?.status??"draft"}><option value="draft">پیش‌نویس</option><option value="published">منتشرشده</option><option value="archived">بایگانی‌شده</option></select></div>
        <label><input type="checkbox" name="pinned" defaultChecked={editing?.pinned??false}/> سنجاق‌شده</label>
        <div style={{display:"flex",gap:8}}><button className="btn btn-primary" disabled={busy}>{editing?"ذخیره تغییرات":"ثبت اطلاعیه"}</button>{editing&&<button type="button" className="btn btn-secondary" onClick={()=>setEditing(null)}>لغو</button>}</div>
      </form>
      <div style={{marginTop:18}}>{items.map(item=><article className="card" key={item.id} style={{padding:14,marginTop:8,display:"flex",justifyContent:"space-between",gap:10}}>
        <div><strong>{item.title}</strong><div className="muted">{item.status}</div></div>
        <div style={{display:"flex",gap:6}}><button className="btn btn-secondary" type="button" onClick={()=>setEditing(item)}>ویرایش</button>{item.status!=="archived"&&<button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>archive(item)}>بایگانی</button>}<button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>remove(item)}>حذف</button></div>
      </article>)}</div>
    </>
  );
}
