import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const user=await authorizeRequest(request,"collaboration.*");if(!user)return NextResponse.json({error:"Forbidden"},{status:403});const {id}=await params;const parsed=z.object({status:z.enum(["new","reviewing","approved","rejected","archived"]),internalNote:z.string().max(3000).optional()}).safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"INVALID_INPUT"},{status:400});const item=await prisma.collaborationRequest.update({where:{id},data:parsed.data}).catch(()=>null);if(!item)return NextResponse.json({error:"NOT_FOUND"},{status:404});await prisma.auditLog.create({data:{userId:user.id,action:"UPDATE",entityType:"CollaborationRequest",entityId:id,details:{status:item.status}}});return NextResponse.json({item})}
