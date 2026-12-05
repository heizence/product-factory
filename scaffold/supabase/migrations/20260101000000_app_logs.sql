-- 앱 로그. 30일 지나면 pg_cron 이 지운다 (무료 플랜 DB 500MB 안에서 유지).
create table if not exists public.app_logs (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  level       text not null check (level in ('info', 'warn', 'error')),
  message     text not null check (char_length(message) <= 1000),
  context     jsonb check (context is null or pg_column_size(context) <= 8192),
  user_id     uuid default auth.uid(),
  platform    text check (char_length(platform) <= 16),
  app_version text check (char_length(app_version) <= 32),
  app_env     text check (app_env in ('dev', 'stage', 'prod'))
);

create index if not exists app_logs_created_at_idx on public.app_logs (created_at desc);

alter table public.app_logs enable row level security;

-- 앱은 쓰기만 한다. 읽기는 대시보드(서비스 롤)에서만.
create policy "app can insert logs"
  on public.app_logs for insert
  to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'app_logs_cleanup',
  '0 3 * * *',
  $$delete from public.app_logs where created_at < now() - interval '30 days'$$
);
