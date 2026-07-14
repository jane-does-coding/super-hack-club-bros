import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForToken, fetchUserProfile } from "@/lib/hackclub-auth";
import { getSession, OAUTH_STATE_COOKIE_NAME } from "@/lib/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

  if (!code) {
    return NextResponse.redirect(new URL("/?error=missing_code", request.url));
  }
  if (!state || !storedState || state !== storedState) {
    return NextResponse.redirect(new URL("/?error=invalid_state", request.url));
  }

  try {
    const tokens = await exchangeCodeForToken(code);
    const profile = await fetchUserProfile(tokens.access_token);

    const session = await getSession();
    session.user = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      slackId: profile.slack_id,
    };
    session.accessToken = tokens.access_token;
    session.refreshToken = tokens.refresh_token;
    await session.save();

    const response = NextResponse.redirect(new URL("/", request.url));
    response.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return response;
  } catch (error) {
    console.error("Hack Club Auth callback failed:", error);
    return NextResponse.redirect(new URL("/?error=auth_failed", request.url));
  }
}
