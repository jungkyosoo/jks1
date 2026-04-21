"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function LoginForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(errorParam ? getErrorMessage(errorParam) : "");
  const [loading, setLoading] = useState(false);

  function getErrorMessage(code: string) {
    const map: Record<string, string> = {
      auth_denied: "인증이 거부되었습니다.",
      invalid_state: "보안 검증에 실패했습니다. 다시 시도해주세요.",
      token_exchange_failed: "인증 처리 중 오류가 발생했습니다.",
      user_fetch_failed: "사용자 정보를 가져올 수 없습니다.",
      server_error: "서버 오류가 발생했습니다.",
    };
    return map[code] || "오류가 발생했습니다.";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/email-login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error);
        return;
      }

      window.location.href = "/";
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="flex w-full max-w-[880px] min-h-[520px] rounded-2xl overflow-hidden shadow-xl">
        {/* Form Side */}
        <div className="flex-1 bg-white p-10 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              Cal<span className="text-coral-500">Memo</span>
            </h1>
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {mode === "login" ? "로그인" : "회원가입"}
          </h2>
          <p className="text-sm text-gray-500 mb-7">
            {mode === "login"
              ? "CalMemo와 함께 일정을 관리하세요."
              : "새 계정을 만들어 시작하세요."}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* OfficeNEXT SSO */}
          <a
            href="/api/auth/login"
            className="flex items-center justify-center gap-2 w-full h-12 px-4 bg-white text-[#331E62] border border-gray-200 rounded-xl shadow-sm text-sm font-medium hover:bg-gray-50 active:bg-gray-100 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" width="24" height="24">
              <g clipPath="url(#on-clip)">
                <path fill="url(#on-grad)" d="M16 0H0v16h16z"/>
                <path fill="#95AFFF" d="m9.714 3.808.018-.026h2.31l-2.8 4.08 3.003 4.356H9.921L8.039 9.49 6.777 7.862z"/>
                <path fill="#fff" d="m6.286 3.808-.018-.026H3.957l2.8 4.08-3.002 4.356h2.324L7.963 9.49l1.26-1.629z"/>
              </g>
              <defs>
                <linearGradient id="on-grad" x1="-370.255" x2="1429.75" y1="1745.67" y2="456.439" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0D1C4B"/><stop offset="0.983" stopColor="#3362FB"/>
                </linearGradient>
                <clipPath id="on-clip"><rect width="16" height="16" fill="#fff" rx="6"/></clipPath>
              </defs>
            </svg>
            오피스넥스트로 로그인
          </a>

          {/* Divider */}
          <div className="flex items-center gap-4 my-5">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">또는</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>

          {/* Email Form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">이름</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="이름을 입력하세요"
                  required
                  className="w-full h-11 px-3.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-coral-400 focus:ring-2 focus:ring-coral-100 transition-colors"
                />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">이메일</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="이메일을 입력하세요"
                required
                className="w-full h-11 px-3.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-coral-400 focus:ring-2 focus:ring-coral-100 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1.5">비밀번호</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="비밀번호를 입력하세요"
                required
                minLength={6}
                className="w-full h-11 px-3.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-coral-400 focus:ring-2 focus:ring-coral-100 transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-coral-500 text-white rounded-xl text-sm font-semibold hover:bg-coral-600 active:bg-coral-700 transition-colors disabled:opacity-50 mt-1"
            >
              {loading ? "처리 중..." : mode === "login" ? "로그인" : "회원가입"}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              type="button"
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              className="text-xs text-coral-500 font-medium hover:underline"
            >
              {mode === "login" ? "계정이 없으신가요? 회원가입" : "이미 계정이 있으신가요? 로그인"}
            </button>
          </div>
        </div>

        {/* Promo Side */}
        <div className="hidden md:flex w-[340px] bg-gradient-to-br from-coral-500 via-lavender-500 to-sky-500 flex-col items-center justify-center p-10 text-white text-center">
          <div className="w-20 h-20 rounded-2xl bg-white/15 flex items-center justify-center mb-6">
            <svg className="w-10 h-10 opacity-90" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
            </svg>
          </div>
          <h2 className="text-lg font-bold mb-2 leading-relaxed">
            심플하고 강력한<br/>달력 메모 서비스
          </h2>
          <p className="text-sm text-white/75 leading-relaxed">
            일정을 카테고리별로 관리하고<br/>한눈에 확인하세요.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50" />}>
      <LoginForm />
    </Suspense>
  );
}
