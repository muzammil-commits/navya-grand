import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  checkLoginRateLimit,
  createAdminSession,
  logAdminActivity,
  recordLoginAttempt,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  verifyPassword,
} from "@/lib/auth";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username is required.").max(80),
  password: z.string().min(1, "Password is required.").max(200),
});

export async function POST(req: NextRequest) {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured. Please set DATABASE_URL." },
        { status: 503 }
      );
    }

    const raw = await req.json();
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Username and password are required." },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;
    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || "";

    const rate = await checkLoginRateLimit(username, ipAddress);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many failed login attempts. Please try again in ${rate.retryAfterMinutes} minutes.`,
        },
        { status: 429 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { username },
      include: {
        role: {
          include: {
            permissions: { include: { permission: true } },
          },
        },
      },
    });

    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
      await recordLoginAttempt(username, ipAddress, false);
      return NextResponse.json(
        { error: "Invalid admin username or password." },
        { status: 401 }
      );
    }

    await recordLoginAttempt(username, ipAddress, true);
    await prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const { rawToken } = await createAdminSession(user.id, {
      ipAddress,
      userAgent,
    });

    const permissions = user.role.permissions.map((rp) => rp.permission.key);

    await logAdminActivity({
      admin: {
        userId: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role.slug,
        roleName: user.role.name,
        permissions,
      },
      action: "LOGIN",
      module: "auth",
      recordId: user.id,
      ipAddress,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role.slug,
        roleName: user.role.name,
        permissions,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });

    return res;
  } catch (error) {
    console.error("POST /api/admin/login error:", error);
    return NextResponse.json(
      { error: "Failed to sign in." },
      { status: 500 }
    );
  }
}
