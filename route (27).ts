import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const schema=z.object({displayName:z.string().min(2).max(120).optional(),roleLabel:z.string().max(120).optional(),biography:z.string().max(3000).optional(),specialties:z.array(z.string()).optional(),publicProfile:z.boolean().optional(),sortOrder:z.number().int().min(0).optional()});
export async function PATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){const user=await authorizeRequest(request,"content.*");if(!user)return NextResponse.json({error:"Forbidden"},{status:403});const {id}=await params;const parsed=schema.safeParse(await request.json().catch(()=>null));if(!parsed.success)return NextResponse.json({error:"INVALID_INPUT"},{status:400});const item=await prisma.teamMember.update({where:{id},data:parsed.data}).catch(()=>null);if(!item)return NextResponse.json({error:"NOT_FOUND"},{status:404});await prisma.auditLog.create({data:{userId:user.id,action:"UPDATE",entityType:"TeamMember",entityId:id}});return NextResponse.json({item})}
export async function DELETE(request:NextRequest,{params}:{params:Promise<{id:string}>}){const user=await authorizeRequest(request,"content.*");if(!user)return NextResponse.json({error:"Forbidden"},{status:403});const {id}=await params;await prisma.teamMember.delete({where:{id}}).catch(()=>null);await prisma.auditLog.create({data:{userId:user.id,action:"DELETE",entityType:"TeamMember",entityId:id}});return NextResponse.json({ok:true})}
