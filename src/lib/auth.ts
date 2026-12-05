import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { isDatabaseConfigured, prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "ng_admin_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    "navya-grand-dev-session-secret-set-ADMIN_SESSION_SECRET-in-prod"
  );
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  storedHash: string
): Promise<boolean> {
  if (!storedHash) return false;
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return bcrypt.compare(password, storedHash);
  }
  // Legacy scrypt support
  const [salt, originalHex] = storedHash.split(":");
  if (!salt || !originalHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) return false;
  return crypto.timingSafeEqual(derived, original);
}

export function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getAuthSecret())
    .update(rawToken)
    .digest("hex");
}

export interface AdminUserSession {
  userId: number;
  username: string;
  fullName: string;
  role: string;
  roleName: string;
  permissions: string[];
}

export async function createAdminSession(
  userId: number,
  meta?: { ipAddress?: string; userAgent?: string }
): Promise<{ rawToken: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.adminSession.create({
    data: {
      tokenHash,
      userId,
      ipAddress: meta?.ipAddress?.slice(0, 64) || null,
      userAgent: meta?.userAgent?.slice(0, 300) || null,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function destroyAdminSession(rawToken: string): Promise<void> {
  if (!rawToken || !isDatabaseConfigured()) return;
  const tokenHash = hashSessionToken(rawToken);
  await prisma.adminSession.deleteMany({
    where: { tokenHash },
  });
}

export async function getCurrentAdmin(): Promise<AdminUserSession | null> {
  if (!isDatabaseConfigured()) return null;
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!session) return null;
    if (session.expiresAt.getTime() <= Date.now()) {
      await prisma.adminSession.deleteMany({ where: { id: session.id } });
      return null;
    }

    if (!session.user || !session.user.isActive) return null;

    return {
      userId: session.user.id,
      username: session.user.username,
      fullName: session.user.fullName,
      role: session.user.role.slug,
      roleName: session.user.role.name,
      permissions: session.user.role.permissions.map((rp) => rp.permission.key),
    };
  } catch {
    return null;
  }
}

export function hasPermission(
  admin: AdminUserSession,
  permissionKey?: string
): boolean {
  if (!permissionKey) return true;
  if (admin.role === "super_admin") return true;
  return admin.permissions.includes(permissionKey);
}

export async function requireAdmin(
  permissionKey?: string
): Promise<
  | { admin: AdminUserSession; errorResponse: null }
  | { admin: null; errorResponse: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }

  if (permissionKey && !hasPermission(admin, permissionKey)) {
    return {
      admin: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden. You do not have permission for this action." },
        { status: 403 }
      ),
    };
  }

  return { admin, errorResponse: null };
}

export async function checkLoginRateLimit(
  username: string,
  ipAddress: string
): Promise<{ allowed: boolean; retryAfterMinutes?: number }> {
  if (!isDatabaseConfigured()) return { allowed: true };
  const windowStart = new Date(Date.now() - 15 * 60 * 1000);
  const failedCount = await prisma.loginAttempt.count({
    where: {
      success: false,
      createdAt: { gte: windowStart },
      OR: [{ username }, { ipAddress }],
    },
  });
  if (failedCount >= 7) {
    return { allowed: false, retryAfterMinutes: 15 };
  }
  return { allowed: true };
}

export async function recordLoginAttempt(
  username: string,
  ipAddress: string,
  success: boolean
): Promise<void> {
  if (!isDatabaseConfigured()) return;
  await prisma.loginAttempt.create({
    data: {
      username: username.slice(0, 80),
      ipAddress: ipAddress.slice(0, 64),
      success,
    },
  });
}

export async function logAdminActivity(params: {
  admin: AdminUserSession;
  action: string;
  module: string;
  recordId?: string | number | null;
  previousValues?: unknown;
  updatedValues?: unknown;
  ipAddress?: string;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    await prisma.activityLog.create({
      data: {
        adminUserId: params.admin.userId,
        adminUsername: params.admin.username,
        action: params.action,
        module: params.module,
        recordId:
          params.recordId !== undefined && params.recordId !== null
            ? String(params.recordId)
            : null,
        previousValuesJson:
          params.previousValues !== undefined
            ? JSON.stringify(params.previousValues)
            : null,
        updatedValuesJson:
          params.updatedValues !== undefined
            ? JSON.stringify(params.updatedValues)
            : null,
        ipAddress: params.ipAddress?.slice(0, 64) || null,
      },
    });
  } catch (err) {
    console.error("ActivityLog write warning:", err);
  }
}

export function generateReference(prefix: string): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${prefix}-${datePart}-${rand}`;
}
