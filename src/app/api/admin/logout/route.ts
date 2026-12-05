import { NextRequest, NextResponse } from "next/server";
import {
  destroyAdminSession,
  getCurrentAdmin,
  logAdminActivity,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  const rawToken = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    await destroyAdminSession(rawToken);
  }
  if (admin) {
    await logAdminActivity({
      admin,
      action: "LOGOUT",
      module: "auth",
      recordId: admin.userId,
    });
  }

  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
