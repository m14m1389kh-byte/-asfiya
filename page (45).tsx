import { PublicHeader } from "@/components/public-header";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  let members: Awaited<ReturnType<typeof prisma.teamMember.findMany>> = [];
  try { members = await prisma.teamMember.findMany({ where: { publicProfile: true }, orderBy: { sortOrder: "asc" } }); } catch {}
  return <><PublicHeader /><main className="container" style={{ paddingBlock: "5rem" }}><p className="eyebrow">اعضای گروه</p><h1>تیم اصفیاء</h1>{members.length ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 16 }}>{members.map((member) => <article key={member.id} className="card" style={{ padding: 20 }}><h2 style={{ fontSize: 20 }}>{member.displayName}</h2><p className="eyebrow">{member.roleLabel}</p><p className="muted">{member.biography}</p></article>)}</div> : <div className="empty-state">اطلاعات اعضای تأییدشده هنوز وارد نشده است.</div>}</main></>;
}
