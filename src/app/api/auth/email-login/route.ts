import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "이메일과 비밀번호를 입력해주세요." }, { status: 400 });
  }

  const { data: user } = await getSupabaseAdmin()
    .from("users")
    .select("id, name, email, password_hash, profile_photo_url, provider")
    .eq("email", email)
    .eq("provider", "email")
    .single();

  if (!user || !user.password_hash) {
    return NextResponse.json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." }, { status: 401 });
  }

  const valid = await compare(password, user.password_hash);
  if (!valid) {
    return NextResponse.json({ error: "이메일 또는 비밀번호가 올바르지 않습니다." }, { status: 401 });
  }

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    profilePhotoUrl: user.profile_photo_url,
    provider: user.provider,
  });

  return NextResponse.json({ success: true });
}
