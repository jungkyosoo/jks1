import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  const state = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");

  const cookieStore = await cookies();
  cookieStore.set("oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.OAUTH_CLIENT_ID!,
    redirect_uri: process.env.OAUTH_REDIRECT_URI!,
    scope: "web",
    state,
  });

  const authorizeUrl = `${process.env.OAUTH_HOST}/oauth/authorize?${params.toString()}`;
  return NextResponse.redirect(authorizeUrl);
}
