"use client";

import Link from "next/link";

export function PublicHeader() {
  return (
    <header className="glass" style={{ position: "sticky", top: 0, zIndex: 40 }}>
      <div className="container" style={{ height: 72, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <Link href="/" aria-label="صفحه اصلی اصفیاء" style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span aria-hidden="true" style={{ width: 36, height: 36, borderRadius: 12, border: "1px solid rgba(217,31,53,.7)", display: "grid", placeItems: "center", color: "#ff5c70", fontWeight: 900 }}>ا</span>
          <strong>گروه هنر رسانه‌ای اصفیاء</strong>
        </Link>
        <nav aria-label="ناوبری اصلی" style={{ display: "flex", gap: 22, alignItems: "center", fontSize: 14 }}>
          <Link href="/works">آثار</Link>
          <Link href="/announcements">اخبار</Link>
          <Link href="/about">درباره ما</Link>
          <Link href="/assistant" className="btn btn-primary" style={{ minHeight: 38 }}>دستیار اصفیاء</Link>
        </nav>
      </div>
    </header>
  );
}
