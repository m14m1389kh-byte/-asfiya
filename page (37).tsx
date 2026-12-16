"use client";

import { useState } from "react";
import { PublicHeader } from "@/components/public-header";

type Message = { role: "user"|"assistant"; text: string };

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "سلام. فقط پرسش‌های مرتبط با اطلاعات عمومی و تأییدشده اصفیاء را بپرسید." },
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    const message = input.trim();
    if (!message || sending) return;
    setInput("");
    setMessages((current) => [...current, { role: "user", text: message }]);
    setSending(true);
    try {
      const response = await fetch("/api/public/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message, language: "fa" }),
      });
      const data = await response.json();
      setMessages((current) => [...current, { role: "assistant", text: data.answer ?? "پاسخ قابل نمایش نیست." }]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", text: "در ارتباط با سامانه پاسخ‌گویی خطایی رخ داد." }]);
    } finally {
      setSending(false);
    }
  }

  return <><PublicHeader /><main className="container" style={{ maxWidth: 820, paddingBlock: "4rem" }}><p className="eyebrow">موتور غیرمولد پاسخ‌گویی</p><h1>دستیار اصفیاء</h1><div className="card" style={{ minHeight: 520, display: "grid", gridTemplateRows: "1fr auto", overflow: "hidden" }}><div aria-live="polite" style={{ display: "grid", alignContent: "start", gap: 12, padding: 20 }}>{messages.map((message, index) => <div key={index} style={{ justifySelf: message.role === "user" ? "start" : "end", maxWidth: "82%", borderRadius: 16, padding: "10px 14px", background: message.role === "user" ? "#262932" : "#5e111c", border: "1px solid rgba(255,255,255,.08)" }}>{message.text}</div>)}</div><form onSubmit={send} style={{ display: "flex", gap: 8, borderTop: "1px solid rgba(255,255,255,.08)", padding: 12 }}><input value={input} onChange={(event) => setInput(event.target.value)} aria-label="متن پرسش" placeholder="پرسش خود را بنویسید..." style={{ flex: 1, border: 0, borderRadius: 10, background: "#0d0e12", color: "white", padding: "12px 14px" }} /><button className="btn btn-primary" disabled={sending} type="submit">{sending ? "در حال بررسی" : "ارسال"}</button></form></div></main></>;
}
