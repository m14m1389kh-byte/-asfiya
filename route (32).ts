import { NextResponse } from "next/server";
import { clearSessionCookie, revokeCurrentSession } from "@/lib/auth";

export async function POST() {
  await revokeCurrentSession();
  return clearSessionCookie(NextResponse.json({ ok: true }));
}
