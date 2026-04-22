# OMC — Object Model Context (test02)

> **모드**: production
> **역할**: AI가 이 프로젝트의 도메인을 이해하기 위한 핵심 객체 모델.
> **파이프라인 계약**:
>   - 여기 정의된 도메인 객체는 `docs/openspec.md`의 API 요청/응답 모델과 정합해야 함
>   - `.pai/harness.json`의 `businessRules` 검증이 이 문서를 참조
> **작성 가이드**: `/pai design` 실행 시 Claude가 openspec.md 엔드포인트에 맞춰 빈 섹션을 채웁니다.

---

## 도메인 객체

### User

```ts
interface User {
  id: string;
  email: string;
  name: string;
  profilePhotoUrl?: string;
  provider: 'email' | 'officenext';
}
```

### CalendarEvent

```ts
interface CalendarEvent {
  id: string;
  title: string;
  date: string;       // YYYY-MM-DD
  startTime: string;  // HH:mm
  endTime: string;    // HH:mm
  categoryId: string;
  memo: string;
}
```

### Category

```ts
interface Category {
  id: string;
  name: string;
  color: string; // hex color (#rrggbb)
}
```

### Session

```ts
interface Session {
  token: string;
  userId: string;
  expiresAt: Date;
}
```

### AuditLog

```ts
interface AuditLog {
  id: string;
  userId: string;
  action: 'create' | 'update' | 'delete' | 'read';
  resource: string;
  at: Date;
  metadata?: Record<string, unknown>;
}
```

## 비즈니스 규칙

<!-- 규칙은 harness가 검증 대상으로 참조. 각 규칙은 "무엇이 참이어야 하는가"로 기술. -->

- **인증 필수**: `User.id`가 없는 요청은 관리자 API 접근 불가
- **이메일 유일성**: `User.email`은 시스템 전체에서 유일
- **세션 만료**: `Session.expiresAt < now()` 이면 모든 API 401
- **감사 로그**: 모든 쓰기 액션(create/update/delete)은 `AuditLog`에 기록
- **권한 분리**: `role === "member"` 사용자는 다른 사용자의 리소스 수정 불가

<!-- TODO: 프로젝트 고유 비즈니스 규칙 추가. 각 규칙은 가능하면 테스트 가능한 형태로. -->

## 도메인 - API 매핑 (선택)

<!-- openspec.md 엔드포인트와 도메인 객체 연결. harness 검증 용. -->

| Endpoint | 요청 모델 | 응답 모델 | 비고 |
|----------|-----------|-----------|------|
| POST /api/auth/login | `{ email, password }` | `Session` | 성공 시 token 발급 |
<!-- TODO: 추가 엔드포인트 매핑 -->

