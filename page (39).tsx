"use client";

import { useState } from "react";
import { PublicHeader } from "@/components/public-header";

export default function CollaboratePage() {
  const [status, setStatus] = useState<"idle"|"sending"|"sent"|"error">("idle");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/public/collaborate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: form.get("fullName"),
        email: form.get("email"),
        phone: form.get("phone"),
        specialty: form.get("specialty"),
        message: form.get("message"),
        consent: form.get("consent") === "on",
      }),
    });
    if (response.ok) {
      setStatus("sent");
      setMessage("درخواست شما با موفقیت ثبت شد.");
      event.currentTarget.reset();
    } else {
      setStatus("error");
      setMessage((await response.json()).error ?? "ثبت درخواست ناموفق بود.");
    }
  }
  return <><PublicHeader /><main className="container" style={{ maxWidth: 760, paddingBlock: "5rem" }}><p className="eyebrow">همکاری و جذب نیرو</p><h1>درخواست همکاری</h1><p className="muted">اطلاعات واردشده صرفاً برای بررسی داخلی و توسط مدیر مجاز استفاده می‌شود.</p><form onSubmit={submit} className="card" style={{ display: "grid", gap: 16, padding: 24 }}><div className="field"><label htmlFor="fullName">نام و نام خانوادگی</label><input id="fullName" name="fullName" required /></div><div className="field"><label htmlFor="email">ایمیل</label><input id="email" name="email" type="email" required /></div><div className="field"><label htmlFor="phone">شماره تماس (اختیاری)</label><input id="phone" name="phone" /></div><div className="field"><label htmlFor="specialty">حوزه تخصص</label><input id="specialty" name="specialty" required /></div><div className="field"><label htmlFor="message">پیام و توضیحات</label><textarea id="message" name="message" required minLength={10} /></div><label style={{ display: "flex", gap: 8, alignItems: "start" }}><input type="checkbox" name="consent" required /><span>موافقت می‌کنم اطلاعات فرم برای بررسی درخواست نگهداری شود.</span></label><button className="btn btn-primary" disabled={status === "sending"} type="submit">{status === "sending" ? "در حال ثبت..." : "ثبت درخواست"}</button>{message && <p role="status" style={{ color: status === "sent" ? "#7ee2a8" : "#ff9aa6" }}>{message}</p>}</form></main></>;
}
