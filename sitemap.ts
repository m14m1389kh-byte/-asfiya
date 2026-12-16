import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const entries: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/works`, changeFrequency: "weekly", priority: .8 },
    { url: `${base}/announcements`, changeFrequency: "weekly", priority: .7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: .6 },
    { url: `${base}/assistant`, changeFrequency: "monthly", priority: .5 },
  ];
  try {
    const works = await prisma.work.findMany({ where: { status: "published" }, select: { slug: true, updatedAt: true } });
    for (const work of works) entries.push({ url: `${base}/works/${work.slug}`, lastModified: work.updatedAt, changeFrequency: "monthly" });
  } catch {}
  return entries;
}
