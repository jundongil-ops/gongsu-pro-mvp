// 공수PRO 24시간 무료 클라우드 실DB 연결 설정 (PC 꺼도 24시간 DB 저장)
// 방법 1 (가장 빠름 · 3분 · $0): Supabase 무료 프로젝트 생성 → supabase/schema.sql 실행 → 아래 두 줄 입력 후 커밋
// 방법 2 (Render 백엔드 사용 시): RENDER_API_URL에 Render 서버 주소 입력 (예: 'https://gongsu-pro-api.onrender.com')
window.GONGSU_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  RENDER_API_URL: ''
};
