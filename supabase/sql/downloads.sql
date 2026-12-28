-- /downloads のファイルをデプロイなしで差し替えるためのテーブルとバケット
-- Supabase ダッシュボード > SQL Editor で1回実行してください。
--
-- 書き込み(アップロード・削除・更新履歴の編集)はすべて Next.js の API Route が
-- service role で行い、そこで管理者かどうかを確認する。
-- 一般ユーザー(anon / authenticated)には読み取りだけを許可する。

-- 1) アップロードされた配布ファイル(古いバージョンも残す)
create table if not exists public.download_files (
  id           uuid primary key default gen_random_uuid(),
  folder       text not null,              -- 例: 'sjp/sjp'(download-meta.json のキーと同じ)
  file_name    text not null,              -- 元のファイル名(ダウンロード時の名前)
  storage_path text not null unique,       -- バケット downloads 内のパス
  size         bigint,
  uploaded_by  uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists download_files_folder_created_idx
  on public.download_files (folder, created_at desc);

alter table public.download_files enable row level security;

drop policy if exists "download_files read" on public.download_files;
create policy "download_files read" on public.download_files
  for select using (true);

-- 2) 更新履歴
create table if not exists public.download_changelogs (
  id            uuid primary key default gen_random_uuid(),
  folder        text not null,
  version       text not null,
  date          text not null,             -- 表示用 '2026/09/20'
  reason        text[] not null default '{}',
  change        text[] not null default '{}',
  in_charge     text[] not null default '{}',
  html          text,                      -- 既存データ互換(iframeのベースパス)
  html_text     text,
  download_path text,                      -- '/download/...' または Storage の公開URL
  sort_order    double precision not null default 0, -- 大きいほど上に表示
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists download_changelogs_folder_idx
  on public.download_changelogs (folder, sort_order desc);

alter table public.download_changelogs enable row level security;

drop policy if exists "download_changelogs read" on public.download_changelogs;
create policy "download_changelogs read" on public.download_changelogs
  for select using (true);

-- 3) Storage バケット(公開読み取り、1ファイル50MBまで = 無料プランの上限)
insert into storage.buckets (id, name, public, file_size_limit)
values ('downloads', 'downloads', true, 52428800)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit;
-- バケットへの書き込みポリシーは作らない(署名付きアップロードURLと service role のみ)。
