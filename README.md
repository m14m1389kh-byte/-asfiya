# Osafia Media Arts Group

## وضعیت پروژه

این مخزن پیاده‌سازی اولیه و قابل اجرای Next.js برای وب‌سایت فارسی و RTL گروه هنر رسانه‌ای اصفیاء است. پشته: Next.js، React، TypeScript، Tailwind CSS، Prisma و PostgreSQL. دستیار کاملاً rule-based است و از هیچ API یا مدل زبانی استفاده نمی‌کند.

## پیش‌نیازها

- Node.js 20.9 یا جدیدتر و npm
- PostgreSQL 16 یا سازگارتر؛ PostgreSQL پیش‌نیاز الزامی اجرای برنامه است.
- Docker و Docker Compose فقط برای راه‌اندازی آسان PostgreSQL محلی لازم‌اند. در نبود Docker، یک سرور PostgreSQL جداگانه را نصب و اجرا کنید.

## نصب و اجرای محلی

1. در ریشه پروژه، فایل تنظیمات نمونه را کپی کنید:
   ```powershell
   Copy-Item .env.example .env
   ```
   در macOS/Linux از `cp .env.example .env` استفاده کنید.
2. برای PostgreSQL محلی (اختیاری)، `docker compose up -d postgres` اجرا کنید. مقدار پیش‌فرض `DATABASE_URL` در `.env.example` با سرویس Compose سازگار است؛ گذرواژه پیش‌فرض فقط برای توسعه محلی است.
3. اگر از PostgreSQL دیگری استفاده می‌کنید، `DATABASE_URL` را در `.env` تنظیم کنید. مقدار `AUTH_SECRET` را با رشته تصادفی محرمانه حداقل ۳۲ نویسه‌ای جایگزین کنید. فایل `.env` را منتشر یا به اشتراک نگذارید.
4. وابستگی‌ها را نصب و Prisma Client را بسازید:
   ```bash
   npm install
   npx prisma generate
   ```
5. مطمئن شوید PostgreSQL در دسترس است، سپس migration و داده‌های پایه را اعمال کنید:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
6. سرور توسعه را اجرا کنید:
   ```bash
   npm run dev
   ```
   سپس `http://localhost:3000` را باز کنید.

Seed محتوای واقعی سایت ایجاد نمی‌کند. برای ساخت مدیر اولیه، پیش از `npm run db:seed` مقدار `ADMIN_EMAIL`، `ADMIN_NAME` و `ADMIN_PASSWORD` را در محیط تنظیم کنید؛ گذرواژه حداقل ۸ نویسه باشد. پس از ساخت مدیر، مقدار `ADMIN_PASSWORD` را از محیط پاک کنید. بدون گذرواژه seed شده، هیچ ورود مدیر پیش‌فرضی وجود ندارد.

## مسیرهای اصلی

- `/`: صفحه عمومی
- `/works`, `/announcements`, `/about`, `/team`, `/backstage`, `/collaborate`, `/assistant`
- `/search`: جست‌وجوی داخلی
- `/privacy`, `/terms`
- `/admin/login`, `/admin`
- APIهای `/api/public/*` و `/api/admin/*`

## داده‌های آزمایشی

Seed هیچ داده واقعی اصفیاء ندارد؛ فقط نقش‌ها، تنظیمات خالی، یک رکورد دستیار آزمایشی با وضعیت `draft` و بخش‌های ساختاری ایجاد می‌کند.

## ساختار ماژول‌ها

- `app/`: صفحات و APIها
- `components/`: اجزای رابط
- `lib/auth.ts`: JWT و مجوزهای سرور
- `lib/assistant.ts`: نرمال‌سازی و تطبیق Rule-based
- `lib/prisma.ts`: دسترسی پایگاه‌داده
- `prisma/schema.prisma`: مدل داده
- `prisma/migrations/`: migrationهای PostgreSQL
- `tests/`: تست‌های کوچک

## امنیت فایل و ورود گروهی

- CSV و Excel برای پیش‌نمایش خوانده می‌شوند و در بانک دانش فعال نیستند.
- فقط ردیف‌های تأییدشده توسط کارمند از API تأیید در وضعیت `draft` ایجاد می‌شوند.
- اسناد خارج از پوشه عمومی ذخیره می‌شوند و استخراج پس از پردازش فقط پیش‌نمایش مدیر را پر می‌کند.
- تأیید نهایی سند نیازمند تأیید صریح مدیر است و متن استخراج‌شده خودکار وارد بانک پاسخ نمی‌شود.

## محدودیت‌های باز

دامنه، سرور، لوگو، فونت، متن‌های واقعی، اطلاعات تماس و شبکه‌های اجتماعی هنوز تأمین نشده‌اند. Push Notification، ایمیل، پیام‌رسان، TOTP واقعی و بازیابی رمز کامل در این نسخه پایه adapter-ready هستند ولی فعال نشده‌اند.
