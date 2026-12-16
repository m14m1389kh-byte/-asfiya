import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "گروه هنر رسانه‌ای اصفیاء",
  description: "وب‌سایت رسمی گروه هنر رسانه‌ای اصفیاء",
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
