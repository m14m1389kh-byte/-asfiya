# پشتیبان‌گیری و بازیابی

## وضعیت فعلی

مسیرهای بکاپ کد هنوز پیاده‌سازی CLI خودکار نیستند. این runbook عملیات دستی PostgreSQL و فایل‌های اپلود را مشخص می‌کند.

## بکاپ دستی PostgreSQL

با PostgreSQL در حال اجرا:

```bash
pg_dump --format=custom --dbname="$DATABASE_URL" --file="osafia-YYYYMMDD.backup"
```

نسخه بکاپ باید خارج از مسیر public و در محل‌های دسترس‌فقط-مدیر نگهداری شود.

## بازیابی

روی دیتابیس staging یا یک دیتابیس خالی:

```bash
createdb osafia_restore
pg_restore --clean --if-exists --dbname="postgresql://USER:PASSWORD@HOST:5432/osafia_restore" "osafia-YYYYMMDD.backup"
```

پس از بازیابی staging را smoke-test کنید. بازیابی روی production فقط با تایید مدیر ارشد مجاز است.

## فایل‌های آپلود

پوشه تنظیم‌شده در `UPLOAD_DIR` را خارج از public و همراه مجوزهای 0700/0600 بکاپ بگیرید. بکاپ و database باید به‌طور هماهنگ بازسازی شوند؛ وابسته به روش استقرار نهایی، رمزنگاری off-site و retention هنوز تصمیم باز است.

## پیشنهادهای نیازمند تأیید

- برنامه دوره‌ای پیشنهادی: روزانه
- retention پیشنهادی: تعداد نسخه و دامنه نگهداری هنوز قطعی نشده
- محل off-site و رمزنگاری: مشخص نشده
