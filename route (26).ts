import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  if (!await authorizeRequest(request, "settings.*")) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  return NextResponse.json({ items: await prisma.siteSetting.findMany({ orderBy:{key:"asc"} }) });
}
export async function PUT(request: NextRequest) {
  const user = await authorizeRequest(request, "settings.*");
  if (!user) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const parsed=z.object({key:z.string().min(1).max(100),value:z.union([z.string(),z.number(),z.boolean(),z.record(z.string(),z.unknown())])}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return NextResponse.json({error:"INVALID_INPUT"}, {status:400});
  const value = parsed.data.value as Prisma.InputJsonValue;
  await prisma.siteSetting.upsert({where:{key:parsed.data.key},create:{key:parsed.data.key,value},update:{value}});
  await prisma.auditLog.create({data:{userId:user.id,action:"UPDATE",entityType:"SiteSetting",entityId:parsed.data.key}});
  return NextResponse.json({ok:true});
}
