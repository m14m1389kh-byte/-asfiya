import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().max(40).optional(),
  specialty: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(3000),
  consent: z.literal(true),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "اطلاعات فرم معتبر نیست.", issues: parsed.error.flatten() }, { status: 400 });
  try {
    const item = await prisma.collaborationRequest.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        specialty: parsed.data.specialty,
        message: parsed.data.message,
      },
    });
    return NextResponse.json({ ok: true, id: item.id });
  } catch {
    return NextResponse.json({ error: "ثبت درخواست فعلاً ممکن نیست." }, { status: 503 });
  }
}
