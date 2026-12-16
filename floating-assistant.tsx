"use client";

import Link from "next/link";

export function FloatingAssistant() {
  return (
    <Link
      href="/assistant"
      aria-label="باز کردن دستیار اصفیاء"
      className="btn btn-primary"
      style={{ position: "fixed", bottom: 18, left: 18, zIndex: 50, minWidth: 124, boxShadow: "0 12px 36px rgba(217,31,53,.28)" }}
    >
      دستیار اصفیاء
    </Link>
  );
}
