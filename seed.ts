import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const superRole = await prisma.role.upsert({
    where: { name: "super-admin" },
    update: {},
    create: { name: "super-admin", label: "مدیر ارشد آزمایشی", permissions: ["*"] },
  });
  await prisma.role.upsert({
    where: { name: "editor" },
    update: {},
    create: { name: "editor", label: "مدیر محتوای آزمایشی", permissions: ["content.*", "media.*", "assistant.*"] },
  });

  const password = process.env.ADMIN_PASSWORD;
  const email = process.env.ADMIN_EMAIL ?? "admin@example.invalid";
  if (password && password.length >= 8) {
    await prisma.user.upsert({
      where: { email: email.toLowerCase() },
      update: {},
      create: {
        email: email.toLowerCase(),
        name: process.env.ADMIN_NAME ?? "مدیر آزمایشی",
        passwordHash: await bcrypt.hash(password, 12),
        roleId: superRole.id,
      },
    });
  }

  await prisma.assistantEntry.upsert({
    where: { id: "seed-assistant-boundary" },
    update: {},
    create: {
      id: "seed-assistant-boundary",
      language: "fa",
      question: "دسترسی به آدرس‌های پیوند داده می‌شود؟",
      variants: ["دسترسی به اطلاعات رسمی چطور است؟"],
      keywords: ["اطلاعات", "پیوند"],
      answer: "این یک داده آزمایشی برچسب‌خورده است. اطلاعات واقعی اصفیاء پس از تأیید و ورود مدیر نمایش داده می‌شود.",
      status: "draft",
      sourceLabel: "Seed آزمایشی — فعال‌سازی عمومی ممنوع",
    },
  });

  await prisma.pageSection.createMany({
    skipDuplicates: true,
    data: [
      { key: "hero", title: "سربرگ اصلی", enabled: true, sortOrder: 1 },
      { key: "works", title: "آثار منتخب", enabled: true, sortOrder: 2 },
      { key: "about", title: "معرفی اصفیاء", enabled: true, sortOrder: 3 },
      { key: "announcements", title: "آخرین اطلاعیه‌ها", enabled: true, sortOrder: 4 },
      { key: "capabilities", title: "توانمندی‌ها", enabled: true, sortOrder: 5 },
      { key: "backstage", title: "پشت‌صحنه", enabled: true, sortOrder: 6 },
      { key: "team", title: "اعضای گروه", enabled: true, sortOrder: 7 },
      { key: "assistant", title: "دستیار اصفیاء", enabled: true, sortOrder: 8 },
      { key: "collaboration", title: "دعوت به همکاری", enabled: true, sortOrder: 9 },
    ],
  });

  await prisma.siteSetting.createMany({
    skipDuplicates: true,
    data: [
      { key: "site_name_fa", value: "گروه هنر رسانه‌ای اصفیاء" },
      { key: "site_name_en", value: "Osafia Media Arts Group" },
      { key: "tagline", value: "در انتظار تأیید متن اصلی برند" },
      { key: "assistant_name", value: "دستیار اصفیاء" },
      { key: "assistant_no_answer", value: "در حال حاضر اطلاعات تأییدشده و کافی برای پاسخ به این پرسش در اختیار ندارم." },
      { key: "assistant_enabled", value: true },
      { key: "assistant_daily_limit_guest", value: 20 },
      { key: "assistant_daily_limit_member", value: 50 },
      { key: "assistant_warning_limit", value: 3 },
      { key: "privacy_retention_days", value: 30 },
      { key: "theme", value: { background: "#08090C", surface: "#15171D", accent: "#D91F35", text: "#F2F2F4", muted: "#92949F" } },
    ],
  });
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
