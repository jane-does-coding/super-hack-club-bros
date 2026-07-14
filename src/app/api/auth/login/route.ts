import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { getAuthorizationUrl } from "@/lib/hackclub-auth";
import { OAUTH_STATE_COOKIE_NAME } from "@/lib/session";

export const runtime = "nodejs";

export async function GET() {
  const state = randomBytes(16).toString("hex");
  const response = NextResponse.redirect(getAuthorizationUrl(state));
  response.cookies.set(OAUTH_STATE_COOKIE_NAME, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600, // 10 minutes, just long enough to complete the OAuth round trip
    path: "/",
  });
  return response;
}
