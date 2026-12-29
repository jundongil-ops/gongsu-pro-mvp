# 공수PRO (GONGSU PRO) — 한국판 Skillit 선지출 0원 풀스택 MVP v4 (평택·용인 반도체 파일럿)

- **운영 형태**: 독립 B2B/인력 플랫폼 MVP (평택·용인 반도체 파일럿)
- **법적 범위**: 직업안정법 제23조 **직업정보제공사업** (구직자 100% 무료 · 협력사 열람/연락 주간 패스 구독 · 직접 알선/성사 수수료 금지 · 건설현장 파견 절대 금지)
- **인프라 비용**: **0원** (외부 npm 패키지 0개 · Node.js 내장 모듈 + 브라우저 네이티브 ZIP/XML 파서 + Supabase 무료 플랜 스키마 포함)

## v4 구현 완료 내역 (E2E 전 항목 검증 완료)
1. **원하는 회사 양식 그대로 30초 자동 변환 + X 고북마크 인터랙티브 UI/UX (`index.html`)**
   - 외부 라이브러리 없이 브라우저 내 ZIP/XML(`DecompressionStream`) 직접 파싱 및 회사 `.docx` 표·서식·헤더 보존 + 기존 샘플 인적사항 자동 삭제
   - 파일 드래그&드롭 Animated Border Beam + 문서 레이저 스캔 라인 + Text Shimmer 로딩 + Multi-State 모핑 CTA + 60ms Staggered 매핑 칩 순차 점등 + Sliding Number 롤링 카운터 + 모바일 드래그 닫기 바텀시트 & `interactive-widget=resizes-content`
   - `[필수]` 변환 처리 / `[선택]` 인재풀 제3자 제공 분리 동의 (서버 API에서도 `optionalConsent=false` 시 HTTP 400 차단)
2. **실제 백엔드 API & 실DB 저장 (`server.mjs` + `supabase/schema.sql`)**
   - `GET /api/talents` (서버측 연락처·성명 마스킹), `POST /api/talents` (선택 동의 검증 + 영구 저장), `POST /api/pass` (주간 패스 활성/Pause), `POST /api/talents/:id/contact`, `POST /api/talents/:id/suppress` (채용 확정 시 90일 자동 비공개)
   - 환경변수 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 입력 시 즉시 Supabase(PostgreSQL 무료 티어) 실DB로 자동 동기화 (`supabase/schema.sql`에 마스킹 뷰 `public_talents_masked` + RLS + `confirm_hire_suppress` RPC 포함)

## 즉시 실행 방법 (선지출 0원)
```bash
# 1) 로컬 풀스택 실행 (실DB 저장 + API 마스킹)
node server.mjs
# 브라우저에서 http://127.0.0.1:4173 접속

# 2) Supabase 무료 플랜 연동 시
# supabase/schema.sql 실행 후 환경변수 설정:
# SUPABASE_URL=https://<project>.supabase.co SUPABASE_ANON_KEY=<anon-key> node server.mjs
```
