"use client";

import { useEffect,useState } from "react";

type RequestItem={id:string;fullName:string;email:string;phone?:string|null;specialty:string;message:string;status:"new"|"reviewing"|"approved"|"rejected"|"archived";internalNote?:string|null;createdAt:string};

export default function CollaborationAdminPage(){
  const [items,setItems]=useState<RequestItem[]>([]);
  const [editing,setEditing]=useState<RequestItem|null>(null);
  const [busy,setBusy]=useState(false);
  async function load(){const response=await fetch("/api/admin/collaboration");if(response.ok)setItems((await response.json()).items)}
  useEffect(()=>{void load()},[]);
  async function update(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();if(!editing)return;setBusy(true);const form=new FormData(event.currentTarget);const response=await fetch(`/api/admin/collaboration/${editing.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify({status:form.get("status"),internalNote:form.get("internalNote")})});setBusy(false);if(response.ok){setEditing(null);await load()}
  }
  return (
    <>
      <p className="eyebrow">اطلاعات محرمانه متقاضیان</p><h1>درخواست‌های همکاری</h1>
      {editing&&<form onSubmit={update} className="card" style={{padding:18,display:"grid",gap:10,marginBottom:12}}>
        <strong>{editing.fullName}</strong>
        <div className="field"><label>وضعیت بررسی</label><select name="status" defaultValue={editing.status}><option value="new">جدید</option><option value="reviewing">در حال بررسی</option><option value="approved">تأییدشده</option><option value="rejected">ردشده</option><option value="archived">بایگانی‌شده</option></select></div>
        <div className="field"><label>یادداشت داخلی مدیر</label><textarea name="internalNote" defaultValue={editing.internalNote??""}/></div>
        <div style={{display:"flex",gap:8}}><button className="btn btn-primary" disabled={busy}>ذخیره وضعیت</button><button type="button" className="btn btn-secondary" onClick={()=>setEditing(null)}>لغو</button></div>
      </form>}
      {items.length?<div style={{display:"grid",gap:10}}>{items.map(item=><article className="card" key={item.id} style={{padding:18,display:"flex",justifyContent:"space-between",gap:10}}>
        <div><strong>{item.fullName}</strong><p className="muted">{item.email} · {item.specialty}</p><p>{item.message}</p><small>{item.status}</small></div>
        <button className="btn btn-secondary" type="button" onClick={()=>setEditing(item)}>بررسی و تغییر وضعیت</button>
      </article>)}</div>:<div className="empty-state">درخواستی ثبت نشده است.</div>}
    </>
  );
}
