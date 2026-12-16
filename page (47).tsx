import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export default async function WorkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  let work = null;
  try { work = await prisma.work.findFirst({ where: { slug, status: "published" } }); } catch {}
  if (!work) notFound();
  return (
    <>
      <PublicHeader />
      <main className="container" style={{ paddingBlock: "5rem" }}>
        <p className="eyebrow">اثر منتشرشده</p>
        <h1>{work.title}</h1>
        {work.summary && <p className="muted" style={{ maxWidth: 760 }}>{work.summary}</p>}
        {work.body && <article style={{ marginTop: 32 }}>{work.body}</article>}
      </main>
    </>
  );
}
