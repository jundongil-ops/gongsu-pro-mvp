# 공수PRO — PC 꺼도 24시간 이력서 DB 쌓이는 무료 실DB 연동 가이드 (3분 · $0)

현재 프론트엔드는 GitHub Pages(`https://jundongil-ops.github.io/gongsu-pro-mvp/`)에 24시간 무중단 배포되어 있습니다.
아래 **3단계(3분, 무료 티어 $0)**만 완료하면 PC가 꺼져 있어도 전국 기술자 이력서가 Supabase PostgreSQL 실DB에 실시간 저장되고, 협력사는 연락처가 마스킹된 뷰(`public_talents_masked`)로 24시간 검색할 수 있습니다.

## 방법 A (추천 · 가장 빠름 · 서버 관리 불필요): Supabase Free Tier 직접 연동
1. **[Supabase](https://supabase.com) 무료 가입 → `New Project`** (리전: `Northeast Asia (Seoul)`)
2. 좌측 **SQL Editor** → [`supabase/schema.sql`](./supabase/schema.sql) 전체 복사·붙여넣기 → **Run**
   - 자동 생성: `talents` 테이블(선택 동의 강제), `public_talents_masked` 마스킹 뷰(3개월 비공개 자동 제외), RLS, `confirm_hire_suppress` 90일 비공개 RPC
3. 좌측 **Project Settings → API**에서 `Project URL`과 `anon public` 키 복사 → GitHub 저장소의 [`config.js`](./config.js) 수정 후 커밋:
   ```js
   window.GONGSU_CONFIG = {
     SUPABASE_URL: 'https://YOUR-PROJECT.supabase.co',
     SUPABASE_ANON_KEY: 'YOUR-ANON-PUBLIC-KEY',
     RENDER_API_URL: ''
   };
   ```
4. 30초 뒤 `https://jundongil-ops.github.io/gongsu-pro-mvp/` 새로고침 → 상단 배지가 **`● Supabase 24h 실DB`**로 자동 전환되며 즉시 실데이터 적재 시작!

## 방법 B (Node API 서버까지 클라우드 상시 운영 시): Render 무료 티어 1클릭 배포
1. [Render.com](https://render.com) → **New → Blueprint** → `jundongil-ops/gongsu-pro-mvp` 선택 (`render.yaml` 자동 인식)
2. 환경변수 `SUPABASE_URL`, `SUPABASE_ANON_KEY` 입력 후 Deploy
3. 발급된 Render URL을 [`config.js`](./config.js)의 `RENDER_API_URL`에 입력하면 프론트엔드와 API 서버가 즉시 연결됩니다.
