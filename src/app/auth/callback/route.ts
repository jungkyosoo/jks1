import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const baseUrl = new URL("/", request.url).toString();

  if (error) {
    return NextResponse.redirect(`${baseUrl}login?error=auth_denied`);
  }

  // Verify state (CSRF)
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  cookieStore.delete("oauth_state");

  if (!state || state !== savedState) {
    return NextResponse.redirect(`${baseUrl}login?error=invalid_state`);
  }

  if (!code) {
    return NextResponse.redirect(`${baseUrl}login?error=no_code`);
  }

  try {
    // Exchange code for access token
    const tokenRes = await fetch(`${process.env.OAUTH_HOST}/oauth/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: process.env.OAUTH_CLIENT_ID!,
        client_secret: process.env.OAUTH_CLIENT_SECRET!,
        code,
        grant_type: "authorization_code",
        redirect_uri: process.env.OAUTH_REDIRECT_URI!,
      }).toString(),
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(`${baseUrl}login?error=token_exchange_failed`);
    }

    const tokenData = await tokenRes.json();

    // Fetch user info
    const userRes = await fetch(`${process.env.OAUTH_HOST}/api/user`, {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userRes.ok) {
      return NextResponse.redirect(`${baseUrl}login?error=user_fetch_failed`);
    }

    const oauthUser = await userRes.json();

    // Upsert user in DB
    const { data: dbUser, error: dbError } = await getSupabaseAdmin()
      .from("users")
      .upsert(
        {
          oauth_id: oauthUser.id,
          account: oauthUser.account,
          name: oauthUser.name,
          email: oauthUser.email,
          profile_photo_url: oauthUser.profile_photo_url,
          provider: "officenext",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "oauth_id" }
      )
      .select("id, name, email, profile_photo_url, provider")
      .single();

    if (dbError) throw dbError;

    // Create session
    await createSession({
      id: dbUser.id,
      name: dbUser.name,
      email: dbUser.email,
      profilePhotoUrl: dbUser.profile_photo_url,
      provider: dbUser.provider,
    });

    // Ensure default categories exist for this user
    const { data: existingCats } = await getSupabaseAdmin()
      .from("categories")
      .select("id")
      .eq("user_id", dbUser.id)
      .limit(1);

    if (!existingCats || existingCats.length === 0) {
      await getSupabaseAdmin().from("categories").insert([
        { name: "업무", color: "#0ea5e9", user_id: dbUser.id },
        { name: "개인", color: "#a855f7", user_id: dbUser.id },
        { name: "미팅", color: "#ff5733", user_id: dbUser.id },
        { name: "건강", color: "#14b8a6", user_id: dbUser.id },
        { name: "공부", color: "#f59e0b", user_id: dbUser.id },
      ]);
    }

    return NextResponse.redirect(baseUrl);
  } catch (err) {
    console.error("OAuth callback error:", err);
    return NextResponse.redirect(`${baseUrl}login?error=server_error`);
  }
}
