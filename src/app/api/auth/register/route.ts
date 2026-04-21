import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { createSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const { name, email, password } = await request.json();

  if (!name || !email || !password) {
    return NextResponse.json({ error: "모든 필드를 입력해주세요." }, { status: 400 });
  }

  if (password.length < 6) {
    return NextResponse.json({ error: "비밀번호는 6자 이상이어야 합니다." }, { status: 400 });
  }

  // Check if email exists
  const { data: existing } = await getSupabaseAdmin()
    .from("users")
    .select("id")
    .eq("email", email)
    .single();

  if (existing) {
    return NextResponse.json({ error: "이미 등록된 이메일입니다." }, { status: 409 });
  }

  const passwordHash = await hash(password, 12);

  const { data: user, error } = await getSupabaseAdmin()
    .from("users")
    .insert({
      name,
      email,
      password_hash: passwordHash,
      provider: "email",
    })
    .select("id, name, email, profile_photo_url, provider")
    .single();

  if (error) {
    return NextResponse.json({ error: "회원가입에 실패했습니다." }, { status: 500 });
  }

  // Create default categories for new user
  await getSupabaseAdmin().from("categories").insert([
    { name: "업무", color: "#0ea5e9", user_id: user.id },
    { name: "개인", color: "#a855f7", user_id: user.id },
    { name: "미팅", color: "#ff5733", user_id: user.id },
    { name: "건강", color: "#14b8a6", user_id: user.id },
    { name: "공부", color: "#f59e0b", user_id: user.id },
  ]);

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    profilePhotoUrl: user.profile_photo_url,
    provider: user.provider,
  });

  return NextResponse.json({ success: true });
}
