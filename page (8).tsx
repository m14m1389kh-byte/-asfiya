"use client";

import { useEffect,useState } from "react";

type Member={id:string;displayName:string;roleLabel:string;biography:string;specialties:string[];publicProfile:boolean;sortOrder:number};

export default function TeamAdmin(){
  const [items,setItems]=useState<Member[]>([]);
  const [editing,setEditing]=useState<Member|null>(null);
  const [busy,setBusy]=useState(false);
  async function load(){const response=await fetch("/api/admin/team");if(response.ok)setItems((await response.json()).items)}
  useEffect(()=>{void load()},[]);
  async function submit(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setBusy(true);const form=new FormData(event.currentTarget);
    const payload={displayName:form.get("displayName"),roleLabel:form.get("roleLabel"),biography:form.get("biography"),specialties:String(form.get("specialties")??"").split("|").map(value=>value.trim()).filter(Boolean),publicProfile:form.get("publicProfile")==="on",sortOrder:Number(form.get("sortOrder")??0)};
    const response=editing
      ? await fetch(`/api/admin/team/${editing.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)})
      : await fetch("/api/admin/team",{method:"POST",headers:{ "content-type":"application/json"},body:JSON.stringify(payload)});
    setBusy(false);if(response.ok){setEditing(null);await load()}
  }
  async function remove(member:Member){if(!window.confirm(`عضو «${member.displayName}» حذف شود؟`))return;setBusy(true);const response=await fetch(`/api/admin/team/${member.id}`,{method:"DELETE"});setBusy(false);if(response.ok)await load()}
  async function togglePublic(member:Member){setBusy(true);const response=await fetch(`/api/admin/team/${member.id}`,{method:"PATCH",headers:{ "content-type":"application/json"},body:JSON.stringify({publicProfile:!member.publicProfile})});setBusy(false);if(response.ok)await load()}

  return (
    <>
      <p className="eyebrow">اعضای منتشرشده</p><h1>مدیریت اعضا</h1>
      <form key={editing?.id??"new"} onSubmit={submit} className="card" style={{display:"grid",gap:10,padding:18}}>
        <div className="field"><label>نام نمایشی</label><input name="displayName" defaultValue={editing?.displayName??""} required/></div>
        <div className="field"><label>سمت یا تخصص</label><input name="roleLabel" defaultValue={editing?.roleLabel??""}/></div>
        <div className="field"><label>بیوگرافی قابل انتشار</label><textarea name="biography" defaultValue={editing?.biography??""}/></div>
        <div className="field"><label>تخصص‌ها با جداکننده |</label><input name="specialties" defaultValue={editing?.specialties.join("|")??""}/></div>
        <div className="field"><label>ترتیب نمایش</label><input name="sortOrder" type="number" min="0" defaultValue={editing?.sortOrder??0}/></div>
        <label><input type="checkbox" name="publicProfile" defaultChecked={editing?.publicProfile??false}/> انتشار عمومی</label>
        <div style={{display:"flex",gap:8}}><button className="btn btn-primary" disabled={busy}>{editing?"ذخیره تغییرات":"ثبت عضو"}</button>{editing&&<button type="button" className="btn btn-secondary" onClick={()=>setEditing(null)}>لغو</button>}</div>
      </form>
      <div style={{marginTop:18}}>{items.map(member=><article className="card" key={member.id} style={{padding:14,marginTop:8,display:"flex",justifyContent:"space-between",gap:10}}>
        <div><strong>{member.displayName}</strong><div className="muted">{member.publicProfile?"منتشر":"عدم انتشار"} · {member.roleLabel}</div></div>
        <div style={{display:"flex",gap:6}}><button className="btn btn-secondary" type="button" onClick={()=>setEditing(member)}>ویرایش</button><button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>togglePublic(member)}>{member.publicProfile?"لغو انتشار":"انتشار"}</button><button className="btn btn-secondary" type="button" disabled={busy} onClick={()=>remove(member)}>حذف</button></div>
      </article>)}</div>
    </>
  );
}
