import { compare } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "./prisma";
import { createHash, randomBytes } from "node:crypto";
import { hasPermission } from "./permissions";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const secret = () => new TextEncoder().encode(
  process.env.AUTH_SECRET ?? "development-only-secret-change-before-deployment"
);

export async function login(input: unknown) {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, error: "INVALID_INPUT" };

  const attemptWindow = new Date(Date.now() - 15 * 60 * 1000);
  const failures = await prisma.loginAttempt.count({
    where: { email: parsed.data.email.toLowerCase(), successful: false, createdAt: { gte: attemptWindow } },
  }).catch(() => 0);
  if (failures >= 5) return { ok: false as const, error: "RATE_LIMITED" };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    include: { role: true },
  });
  if (!user || !user.active) {
    await prisma.loginAttempt.create({ data: { email: parsed.data.email.toLowerCase(), successful: false } }).catch(() => null);
    return { ok: false as const, error: "INVALID_CREDENTIALS" };
  }

  const valid = await compare(parsed.data.password, user.passwordHash);
  if (!valid) {
    await prisma.loginAttempt.create({ data: { email: parsed.data.email.toLowerCase(), userId: user.id, successful: false } }).catch(() => null);
    return { ok: false as const, error: "INVALID_CREDENTIALS" };
  }

  const jti = randomBytes(18).toString("hex");
  const tokenHash = createHash("sha256").update(jti).digest("hex");
  const token = await new SignJWT({
    sub: user.id,
    role: user.role.name,
    permissions: user.role.permissions,
    jti,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(secret());
  await prisma.adminSession.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000),
    },
  }).catch(() => null);
  await prisma.loginAttempt.create({ data: { email: parsed.data.email.toLowerCase(), userId: user.id, successful: true } }).catch(() => null);

  return {
    ok: true as const,
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role.name },
  };
}

export async function getSession() {
  const store = await cookies();
  const token = store.get("osafia_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !payload.jti) return null;
    const tokenHash = createHash("sha256").update(String(payload.jti)).digest("hex");
    const adminSession = await prisma.adminSession.findUnique({ where: { tokenHash } });
    if (!adminSession || adminSession.revokedAt || adminSession.expiresAt <= new Date()) return null;
    const inactivityMinutes = Number(process.env.ADMIN_INACTIVITY_MINUTES ?? 30);
    const inactiveBefore = new Date(Date.now() - inactivityMinutes * 60 * 1000);
    if (adminSession.lastSeenAt < inactiveBefore) {
      await prisma.adminSession.update({ where: { id: adminSession.id }, data: { revokedAt: new Date() } }).catch(() => null);
      return null;
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });
    if (!user || !user.active) return null;
    await prisma.adminSession.update({ where: { id: adminSession.id }, data: { lastSeenAt: new Date() } }).catch(() => null);
    return { id: user.id, name: user.name, email: user.email, role: user.role.name, permissions: user.role.permissions };
  } catch {
    return null;
  }
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set("osafia_session", token, {
    httpOnly: true,
    secure: process.env.AUTH_COOKIE_SECURE === "true",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set("osafia_session", "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
  return response;
}

export function requirePermission(session: Awaited<ReturnType<typeof getSession>>, permission: string) {
  return hasPermission(session ? { role: session.role, permissions: session.permissions } : null, permission);
}

export async function authorizeRequest(request: NextRequest, permission: string) {
  const token = request.cookies.get("osafia_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub || !payload.jti) return null;
    const tokenHash = createHash("sha256").update(String(payload.jti)).digest("hex");
    const adminSession = await prisma.adminSession.findUnique({ where: { tokenHash } });
    if (!adminSession || adminSession.revokedAt || adminSession.expiresAt <= new Date()) return null;
    const inactivityMinutes = Number(process.env.ADMIN_INACTIVITY_MINUTES ?? 30);
    const inactiveBefore = new Date(Date.now() - inactivityMinutes * 60 * 1000);
    if (adminSession.lastSeenAt < inactiveBefore) {
      await prisma.adminSession.update({ where: { id: adminSession.id }, data: { revokedAt: new Date() } }).catch(() => null);
      return null;
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true },
    });
    if (!user || !user.active) return null;
    if (!requirePermission({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role.name,
      permissions: user.role.permissions,
    }, permission)) return null;
    await prisma.adminSession.update({ where: { id: adminSession.id }, data: { lastSeenAt: new Date() } }).catch(() => null);
    return user;
  } catch {
    return null;
  }
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const token = store.get("osafia_session")?.value;
  if (!token) return;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.jti) return;
    const tokenHash = createHash("sha256").update(String(payload.jti)).digest("hex");
    await prisma.adminSession.updateMany({ where: { tokenHash, revokedAt: null }, data: { revokedAt: new Date() } });
  } catch {}
}
