import { NextRequest, NextResponse } from "next/server";
import { login, setSessionCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const result = await login(body);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.error === "RATE_LIMITED" ? 429 : 401 },
    );
  }
  const response = NextResponse.json({ user: result.user });
  return setSessionCookie(response, result.token);
}
