# OpenSpec — CalMemo (달력 메모 서비스)

> **모드**: production · 운영 — 테스트/QA 대상. 모든 기능과 API 계약을 완전히 정의해야 함.
> **위치**: 이 문서가 파이프라인의 중앙 허브입니다 — gstack, harness, omc가 모두 참조.
> **작성 가이드**: `/pai design` 실행 시 Claude가 심층 인터뷰로 빈 섹션을 채웁니다.

---

## 1. 목적 (Purpose)

심플하고 직관적인 달력 메모 서비스. 사용자가 월별 달력을 보면서 일정을 등록·수정·삭제하고, 카테고리별로 구분하여 관리할 수 있다. 데이터는 브라우저 LocalStorage에 저장되어 별도 서버 없이 동작한다.

## 2. 사용자 (Users)

| 역할 | 권한 | 주요 사용 시나리오 |
|------|------|-------------------|
| 일반 사용자 | 읽기/쓰기 | 달력 조회, 일정 등록/수정/삭제, 카테고리 관리 |

## 3. 핵심 기능 (Features)

- [x] 월별 달력 뷰 (이전/다음 달 이동, 오늘 날짜 강조)
- [x] 날짜 클릭 시 해당 날짜 일정 패널 표시
- [x] 날짜 더블클릭 시 일정 등록 다이얼로그 표시
- [x] 일정 CRUD (제목, 날짜, 시작/종료 시간, 카테고리, 메모)
- [x] 카테고리 관리 (기본 프리셋 + 커스텀 추가/수정/삭제, 색상 선택)
- [x] 이번 달 요약 통계 (전체 일정 수, 카테고리 수)
- [x] 반응형 레이아웃 (모바일/데스크톱)

## 4. 기술 스택 (Stack)

- **Language**: TypeScript
- **Frontend**: Next.js 15 (App Router)
- **UI**: shadcn/ui + Tailwind CSS + Radix UI
- **Database**: Supabase (PostgreSQL) — 사용자별 데이터 분리 (RLS)
- **Auth**: OfficeNEXT OAuth + 이메일/비밀번호 (JWT 세션)
- **Package Manager**: npm
- **Deployment**: Vercel

## 5. API 엔드포인트 (Endpoints)

### 5-1. REST API (서버)

| Method | Path | 설명 | 요청 | 응답 |
|--------|------|------|------|------|
| GET | `/api/auth/login` | OfficeNEXT OAuth 시작 | — | redirect |
| POST | `/api/auth/email-login` | 이메일 로그인 | `{ email, password }` | `{ success: true }` |
| POST | `/api/auth/register` | 이메일 회원가입 | `{ name, email, password }` | `{ success: true }` |
| GET | `/api/auth/me` | 현재 세션 사용자 조회 | — | `User` |
| POST | `/api/auth/logout` | 로그아웃 | — | `{ success: true }` |
| GET | `/auth/callback` | OAuth 콜백 처리 | `?code&state` | redirect |

### 5-2. 클라이언트 데이터 함수 (`src/lib/storage.ts`)

| Function | 시그니처 | 설명 |
|----------|----------|------|
| `getEvents` | `(userId: string) => Promise<CalendarEvent[]>` | 사용자 일정 전체 조회 |
| `addEvent` | `(event: Omit<CalendarEvent, "id">, userId: string) => Promise<CalendarEvent>` | 일정 추가 |
| `updateEvent` | `(id: string, updates: Partial<CalendarEvent>) => Promise<void>` | 일정 수정 |
| `deleteEvent` | `(id: string) => Promise<void>` | 일정 삭제 |
| `getCategories` | `(userId: string) => Promise<Category[]>` | 사용자 카테고리 전체 조회 |
| `addCategory` | `(cat: Omit<Category, "id">, userId: string) => Promise<Category>` | 카테고리 추가 |
| `updateCategory` | `(id: string, updates: Partial<Category>) => Promise<void>` | 카테고리 수정 |
| `deleteCategory` | `(id: string) => Promise<void>` | 카테고리 삭제 (연결 이벤트 포함) |

## 6. 비기능 요구사항

- **성능**: 초기 로딩 시 LocalStorage에서 즉시 데이터 로드
- **접근성**: 키보드 네비게이션, 시맨틱 HTML
- **디자인**: 컬러풀 & 활기찬 스타일 (Todoist/Fantastical 톤)

---

## 파이프라인 계약 (이 문서가 참조되는 곳)

- `harness.json` → `specFile`로 이 문서 참조 (설계↔구현 일치 검증)
- `gstack.json` → 각 엔드포인트에 대한 테스트 존재 확인
- `.pai/omc.md` → 도메인 객체가 요청/응답 모델과 정합하는지 확인
