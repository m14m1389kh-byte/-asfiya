import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export default async function AnnouncementPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let item = null;
  try { item = await prisma.announcement.findFirst({ where: { slug, status: "published" } }); } catch {}
  if (!item) notFound();
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">اطلاعیه رسمی</p><h1>{item.title}</h1>{item.summary && <p className="muted">{item.summary}</p>}<article>{item.body}</article></main></>;
}
