import { NextRequest, NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ sessionHash:string }> }) {
  const user = await authorizeRequest(request, "assistant.*");
  if (!user) return NextResponse.json({ error:"Forbidden" }, { status:403 });
  const { sessionHash } = await params;
  await prisma.assistantBlock.update({
    where:{ sessionHash },
    data:{ warnings:0, blockedAt:null, blockedUntil:null },
  }).catch(() => null);
  await prisma.auditLog.create({ data:{ userId:user.id, action:"UNBLOCK_ASSISTANT_SESSION", entityType:"AssistantBlock", entityId:sessionHash } });
  return NextResponse.json({ok:true});
}
