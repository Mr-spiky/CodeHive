import "server-only";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

const COOKIE_NAME = "codehive_session";
const secretKey = () => new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me");

export async function createSession(userId: string, email: string) {
  if (process.env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    console.warn("[Auth] JWT_SECRET is not set in production; using fallback secret.");
  }

  let token: string;
  try {
    token = await new SignJWT({ userId, email })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("30d")
      .sign(secretKey());
  } catch (err) {
    console.error("[Auth] JWT signing failed:", err);
    throw new Error("AUTH_JWT_SIGN_FAILED");
  }

  try {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
  } catch (err) {
    console.error("[Auth] Session cookie creation failed:", err);
    throw new Error("AUTH_COOKIE_SET_FAILED");
  }
}

export async function getSession(): Promise<{ userId: string; email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return { userId: payload.userId as string, email: payload.email as string };
  } catch {
    return null;
  }
}

export async function verifySession(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return { userId: payload.userId as string, email: payload.email as string };
  } catch {
    return null;
  }
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Fetches the full, live User row for the current session. Server
// components needing real xp/journeyStage/role should always call this
// rather than trust stale JWT claims for anything gamification-related.
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  try {
    const { rawPrisma, runWithDbRetry } = await import("@/lib/prisma");
    const user = await runWithDbRetry(
      () => rawPrisma.user.findUnique({ where: { id: session.userId } }),
      "getCurrentUser"
    );
    if (!user || user.isActive === false) return null;
    return user;
  } catch (err) {
    console.error("[Auth] getCurrentUser lookup failed:", err);
    return null;
  }
});
