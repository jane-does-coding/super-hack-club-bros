import { cookies } from "next/headers";
import { getIronSession, type IronSession, type SessionOptions } from "iron-session";
import { refreshAccessToken } from "@/lib/hackclub-auth";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  slackId?: string;
}

export interface SessionData {
  user?: SessionUser;
  accessToken?: string;
  refreshToken?: string;
}

export const SESSION_COOKIE_NAME = "hcauth_session";
/** Short-lived cookie used to carry the OAuth `state` value across the auth redirect. */
export const OAUTH_STATE_COOKIE_NAME = "hcauth_oauth_state";

// Hack Club Auth access tokens live ~6 months (15778800s); keep the session
// cookie's lifetime in that ballpark so the login doesn't expire early.
const SESSION_TTL_SECONDS = 15778800;

export const sessionOptions: SessionOptions = {
  password: process.env.SESSION_SECRET ?? "",
  cookieName: SESSION_COOKIE_NAME,
  ttl: SESSION_TTL_SECONDS,
  cookieOptions: {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  },
};

/**
 * Reads (and, in Route Handlers/Server Actions, allows saving) the current session.
 * Works in Server Components too, but session.save()/destroy() only succeed where
 * Next.js permits writing cookies (Route Handlers, Server Actions, middleware).
 */
export async function getSession() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
    throw new Error(
      "SESSION_SECRET env var must be set and at least 32 characters long"
    );
  }
  const cookieStore = await cookies();
  return getIronSession<SessionData>(cookieStore, sessionOptions);
}

/** Convenience helper for gating routes/pages on a logged-in user. */
export async function requireUser() {
  const session = await getSession();
  return session.user ?? null;
}

/**
 * Refreshes the Hack Club Auth access token using the session's refresh token
 * and persists the result. Hack Club Auth rotates refresh tokens on every use,
 * so the new refresh_token (not just the access_token) must always be saved —
 * reusing a stale refresh token will fail on the next call.
 *
 * Access tokens are long-lived (~6 months), so this is mainly here for
 * completeness / the rare case a token gets revoked early; call it if a
 * request to a Hack Club Auth-protected API comes back 401.
 */
export async function refreshSessionTokens(
  session: IronSession<SessionData>
) {
  if (!session.refreshToken) {
    throw new Error("Cannot refresh: no refresh token on session");
  }
  const tokens = await refreshAccessToken(session.refreshToken);
  session.accessToken = tokens.access_token;
  session.refreshToken = tokens.refresh_token;
  await session.save();
  return tokens;
}

/** Checks the ADMIN_USER_IDS env var (comma-separated Hack Club Auth user ids). */
export function isAdminUserId(userId: string | undefined): boolean {
  if (!userId) return false;
  const adminIds = (process.env.ADMIN_USER_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);
  return adminIds.includes(userId);
}

/** Returns the current session only if it belongs to a logged-in admin, else null. */
export async function requireAdminSession() {
  const session = await getSession();
  if (!session.user || !isAdminUserId(session.user.id)) {
    return null;
  }
  return session;
}
