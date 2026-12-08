import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
} from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  const configuredEmail = (process.env.ADMIN_EMAIL ?? "").trim();
  const configuredPassword = process.env.ADMIN_PASSWORD ?? "";

  if (!configuredEmail || !configuredPassword) {
    return NextResponse.json(
      { error: "ADMIN_EMAIL or ADMIN_PASSWORD is not configured in .env.local." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };

  const submittedEmail = (body.email ?? "").trim().toLowerCase();
  const submittedPassword = body.password ?? "";

  if (
    submittedEmail !== configuredEmail.toLowerCase() ||
    submittedPassword !== configuredPassword
  ) {
    return NextResponse.json(
      { error: "Invalid administrator email or password." },
      { status: 401 }
    );
  }

  const token = await createAdminSessionToken(configuredEmail);
  const response = NextResponse.json({ ok: true, email: configuredEmail });

  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
