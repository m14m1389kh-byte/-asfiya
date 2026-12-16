import { PublicHeader } from "@/components/public-header";

export default function AboutPage() {
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">درباره ما</p><h1>گروه هنر رسانه‌ای اصفیاء</h1><div className="card" style={{ padding: "clamp(24px,5vw,52px)" }}><h2>مأموریت و چشم‌انداز</h2><p className="muted">متن رسمی هنوز تأیید نشده است و در این نسخه عمداً وارد نشده است. مدیر می‌تواند از پنل اطلاعات تأییدشده را تنظیم کند.</p><h2>حوزه‌های فعالیت</h2><p className="muted">پیکربندی حوزه‌های فعالیت پس از دریافت محتوای رسمی فعال می‌شود.</p></div></main></>;
}
