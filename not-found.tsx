import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
export default function NotFound() {
  return <><PublicHeader /><main className="container" style={{ minHeight: "65vh", display: "grid", placeContent: "center", textAlign: "center" }}><p className="eyebrow">خطای ۴۰۴</p><h1>این صفحه یافت نشد</h1><p className="muted">نشانی را بررسی کنید یا به صفحه اصلی بازگردید.</p><Link className="btn btn-primary" href="/">بازگشت به خانه</Link></main></>;
}
