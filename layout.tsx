import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminSignout } from "@/components/admin-signout";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  return (
    <div style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "230px 1fr" }}>
      <aside className="glass" style={{ borderLeft: "1px solid rgba(255,255,255,.08)", padding: 18 }}>
        <h2 style={{ fontSize: 18 }}>پنل اصفیاء</h2>
        <nav style={{ display: "grid", gap: 4 }}>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin">داشبورد</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/works">آثار</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/announcements">اطلاعیه‌ها</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/team">اعضا</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/collaboration">درخواست‌های همکاری</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/assistant">دستیار و پرسش‌وپاسخ</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/documents">اسناد دانش</Link>
          <Link style={{ padding: "9px 12px", borderRadius: 8 }} href="/admin/settings">تنظیمات</Link>
        </nav>
        <p className="muted" style={{ position: "fixed", bottom: 16, fontSize: 12 }}>{session.name} · {session.role}</p>
        <AdminSignout />
      </aside>
      <main style={{ padding: "28px clamp(20px,4vw,48px)", overflow: "hidden" }}>{children}</main>
    </div>
  );
}
