"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    if (response.ok) router.replace("/admin");
    else setError("ایمیل یا گذرواژه معتبر نیست.");
  }
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}><form onSubmit={submit} className="card" style={{ width: "min(420px,100%)", display: "grid", gap: 14, padding: 28 }}><p className="eyebrow">پنل مدیریت اصفیاء</p><h1 style={{ margin: 0 }}>ورود مدیران</h1><div className="field"><label htmlFor="email">ایمیل</label><input id="email" name="email" type="email" required autoComplete="username" /></div><div className="field"><label htmlFor="password">گذرواژه</label><input id="password" name="password" type="password" required minLength={8} autoComplete="current-password" /></div>{error && <p role="alert" style={{ color: "#ff9aa6" }}>{error}</p>}<button className="btn btn-primary" type="submit">ورود امن</button></form></main>;
}
