-- الصق هذا كله في Supabase > SQL Editor ثم اضغط Run (مرة واحدة فقط)

create table if not exists public.kv (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default now()
);

-- قفل الجدول: لا أحد يقرأه أو يكتب فيه إلا الخادم (عبر مفتاح service_role)
alter table public.kv enable row level security;

-- مجلد الصور والفيديو والصوت (عام للقراءة)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;
