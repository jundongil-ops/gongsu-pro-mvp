-- 공수PRO (GONGSU PRO) — Supabase (PostgreSQL) 무료 플랜 즉시 배포용 스키마
-- 법적 기준: 직업정보제공사업(직업안정법 제23조) + 개인정보 필수/선택 분리 동의 + 채용 확정 3개월 비공개

create extension if not exists "pgcrypto";

-- 1. 기술자 인재풀 (선택 동의한 기술자만 저장)
create table if not exists public.talents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  trade text not null,
  grade text not null,
  years int not null default 0,
  wage_manwon int not null default 0,
  region text not null,
  avail_date date,
  housing text not null,
  car text not null,
  certs jsonb not null default '[]'::jsonb,
  history text not null default '',
  available boolean not null default true,
  optional_consent boolean not null check (optional_consent = true),
  consent_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '1 year'),
  suppressed_until timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_talents_search
  on public.talents (trade, region, available, suppressed_until);

-- 2. 협력사 주간 패스 (약정 없음 · Pause 가능)
create table if not exists public.employer_passes (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  biz_no text not null,
  status text not null check (status in ('free', 'active', 'paused')) default 'free',
  weekly_price_krw int not null default 50000,
  activated_at timestamptz,
  paused_at timestamptz,
  updated_at timestamptz not null default now()
);

-- 3. 연락 요청 & 채용 확정(3개월 비공개) 로그
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employer_passes(id) on delete cascade,
  talent_id uuid references public.talents(id) on delete cascade,
  status text not null check (status in ('requested', 'accepted', 'hired', 'declined')) default 'requested',
  created_at timestamptz not null default now()
);

-- 4. 협력사 무료 검색용 마스킹 뷰 (연락처/성명 비공개 + 3개월 비공개 자동 필터링)
create or replace view public.public_talents_masked as
select
  id,
  left(name, 1) || '*' || case when char_length(name) > 2 then substring(name from 3) else '' end as masked_name,
  trade,
  grade,
  years,
  wage_manwon,
  region,
  avail_date,
  housing,
  car,
  certs,
  history,
  available,
  suppressed_until,
  created_at
from public.talents
where optional_consent = true
  and expires_at > now()
  and (suppressed_until is null or suppressed_until <= now());

-- 5. 채용 확정 시 90일 자동 비공개 RPC (경쟁사 빼가기 방지)
create or replace function public.confirm_hire_suppress(p_talent_id uuid)
returns timestamptz
language plpgsql
security definer
as $$
declare
  v_until timestamptz := now() + interval '90 days';
begin
  update public.talents
     set suppressed_until = v_until
   where id = p_talent_id;
  return v_until;
end;
$$;

-- 6. RLS (Row Level Security)
alter table public.talents enable row level security;

create policy "Anyone can insert with optional consent"
  on public.talents for insert
  with check (optional_consent = true);

-- 원본 테이블 직접 SELECT는 차단하고, 마스킹 뷰 및 90일 비공개 RPC만 공개 (연락처 보호)
revoke select on public.talents from anon;
grant select on public.public_talents_masked to anon;
grant execute on function public.confirm_hire_suppress(uuid) to anon;
