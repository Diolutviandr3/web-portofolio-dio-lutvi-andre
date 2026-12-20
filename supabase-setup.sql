-- ============================================================================
-- SUPABASE SETUP SCRIPT UNTUK PORTOFOLIO DIO LUTVI ANDRE
-- Jalankan seluruh script ini di: Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Buat tabel utama untuk menyimpan seluruh item portofolio
create table if not exists public.portfolio_items (
    id uuid primary key default gen_random_uuid(),
    section text not null check (section in ('skills', 'experiences', 'achievements', 'projects', 'certifications', 'articles')),
    data jsonb not null default '{}'::jsonb,
    sort_order integer not null default 0,
    created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_items_section_order
    on public.portfolio_items (section, sort_order asc, created_at desc);

-- 2. Aktifkan Row Level Security (RLS)
alter table public.portfolio_items enable row level security;

-- 3. Policy: Semua pengunjung dapat melihat data portofolio
drop policy if exists "Public read portfolio_items" on public.portfolio_items;
create policy "Public read portfolio_items"
    on public.portfolio_items
    for select
    using (true);

-- 4. Policy: Hanya akun Admin (email Anda) yang boleh tambah, ubah, dan hapus data
--    CATATAN: Ganti email di bawah jika akun login Supabase Auth Anda berbeda.
drop policy if exists "Admin insert portfolio_items" on public.portfolio_items;
create policy "Admin insert portfolio_items"
    on public.portfolio_items
    for insert
    to authenticated
    with check ((auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com');

drop policy if exists "Admin update portfolio_items" on public.portfolio_items;
create policy "Admin update portfolio_items"
    on public.portfolio_items
    for update
    to authenticated
    using ((auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com')
    with check ((auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com');

drop policy if exists "Admin delete portfolio_items" on public.portfolio_items;
create policy "Admin delete portfolio_items"
    on public.portfolio_items
    for delete
    to authenticated
    using ((auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com');

-- ============================================================================
-- 5. SETUP STORAGE BUCKET UNTUK UPLOAD GAMBAR SERTIFIKAT & KEGIATAN
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('portfolio-assets', 'portfolio-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read portfolio-assets" on storage.objects;
create policy "Public read portfolio-assets"
    on storage.objects
    for select
    using (bucket_id = 'portfolio-assets');

drop policy if exists "Admin upload portfolio-assets" on storage.objects;
create policy "Admin upload portfolio-assets"
    on storage.objects
    for insert
    to authenticated
    with check (
        bucket_id = 'portfolio-assets'
        and (auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com'
    );

drop policy if exists "Admin delete portfolio-assets" on storage.objects;
create policy "Admin delete portfolio-assets"
    on storage.objects
    for delete
    to authenticated
    using (
        bucket_id = 'portfolio-assets'
        and (auth.jwt() ->> 'email') = 'diolutviandre1412@gmail.com'
    );
