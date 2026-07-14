const AUTH_BASE_URL = "https://auth.hackclub.com";

export interface HackClubUser {
  id: string;
  name: string;
  email: string;
  slack_id?: string;
  [key: string]: unknown;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in?: number;
  scope?: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

export function getAuthorizationUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: requireEnv("HACKCLUB_AUTH_CLIENT_ID"),
    redirect_uri: requireEnv("HACKCLUB_AUTH_REDIRECT_URI"),
    response_type: "code",
    scope: "openid profile email name slack_id",
    state,
  });
  return `${AUTH_BASE_URL}/oauth/authorize?${params.toString()}`;
}

async function postToken(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(`${AUTH_BASE_URL}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(
      `Hack Club Auth token request failed (${res.status}): ${await res.text()}`
    );
  }
  return res.json();
}

export function exchangeCodeForToken(code: string): Promise<TokenResponse> {
  return postToken({
    client_id: requireEnv("HACKCLUB_AUTH_CLIENT_ID"),
    client_secret: requireEnv("HACKCLUB_AUTH_CLIENT_SECRET"),
    redirect_uri: requireEnv("HACKCLUB_AUTH_REDIRECT_URI"),
    code,
    grant_type: "authorization_code",
  });
}

/**
 * Hack Club Auth rotates refresh tokens on every use — callers must persist
 * the new refresh_token returned here, not just the new access_token.
 */
export function refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
  return postToken({
    client_id: requireEnv("HACKCLUB_AUTH_CLIENT_ID"),
    client_secret: requireEnv("HACKCLUB_AUTH_CLIENT_SECRET"),
    grant_type: "refresh_token",
    refresh_token: refreshToken,
  });
}

export async function fetchUserProfile(accessToken: string): Promise<HackClubUser> {
  const res = await fetch(`${AUTH_BASE_URL}/api/v1/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(
      `Hack Club Auth /api/v1/me failed (${res.status}): ${await res.text()}`
    );
  }
  return res.json();
}
