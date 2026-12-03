import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { jwtVerify, SignJWT } from "jose";
import { db } from "@/lib/db";

export const SESSION_COOKIE = "hiva_session";
const SESSION_DAYS = 7;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "STAFF" | "ADMIN";
};

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) {
    throw new Error("AUTH_SECRET is missing or too short. Set it in .env");
  }
  return new TextEncoder().encode(value);
}

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret());

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Reads the signed cookie and loads the current user. Cached per request. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;

    const user = await db.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    if (!user || !user.isActive) return null;

    return { id: user.id, name: user.name, email: user.email, role: user.role as SessionUser["role"] };
  } catch {
    return null;
  }
});

export function isAdminRole(role?: string) {
  return role === "ADMIN" || role === "STAFF";
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || !isAdminRole(user.role)) return null;
  return user;
}
