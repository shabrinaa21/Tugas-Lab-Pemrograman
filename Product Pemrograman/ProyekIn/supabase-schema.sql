-- ProyekIn — Supabase / PostgreSQL Schema
-- Jalankan seluruh script ini di Supabase Dashboard > SQL Editor > New query.
-- Script ini idempotent (aman dijalankan ulang) dan mencakup tabel, RLS, RPC aman, serta data awal.

create extension if not exists pgcrypto;

-- 1. Tabel Proyek (ditawarkan UMKM, Komunitas, atau Lembaga Sosial)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  emoji text not null default '🚀',
  title text not null,
  category text not null check (category in ('Web', 'Data', 'Desain', 'Konten')),
  partner_type text not null check (partner_type in ('UMKM', 'Komunitas', 'Lembaga sosial')),
  partner_name text not null,
  partner_contact text not null,
  location text not null default 'Remote',
  estimated_hours integer not null default 12 check (estimated_hours between 1 and 500),
  level text not null default 'Pemula' check (level in ('Pemula', 'Menengah', 'Lanjut')),
  compensation_type text not null default 'paid' check (compensation_type in ('paid', 'social')),
  budget_amount numeric(14,2) not null default 0 check (budget_amount >= 0),
  slots_total integer not null default 2 check (slots_total between 1 and 20),
  slots_filled integer not null default 0 check (slots_filled >= 0 and slots_filled <= slots_total),
  description text not null,
  portfolio_output text not null,
  deliverables text[] not null default '{}',
  skills text[] not null default '{}',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Tabel Mahasiswa
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null unique,
  phone text not null,
  university text not null,
  major text not null,
  semester integer not null default 5 check (semester between 1 and 14),
  portfolio_url text,
  created_at timestamptz not null default now()
);

-- 3. Tabel Aplikasi / Pengerjaan Proyek
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_code text not null unique,
  project_id uuid not null references public.projects(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  student_name text not null,
  student_email text not null,
  student_phone text not null,
  university text not null,
  major text not null,
  portfolio_url text,
  motivation text,
  status text not null default 'submitted'
    check (status in ('submitted', 'in_progress', 'review', 'payment_pending', 'paid', 'cancelled')),
  progress_note text,
  submission_url text,
  case_study_summary text,
  client_rating integer check (client_rating between 1 and 5),
  client_testimonial text,
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending', 'paid', 'released')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists applications_active_unique
  on public.applications (project_id, lower(student_email))
  where (status <> 'cancelled');

-- 4. Tabel Pembayaran & Invoice (Escrow Honor Proyek / Portofolio Pro / Featured Listing)
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_code text not null unique,
  application_id uuid references public.applications(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  payer_name text not null,
  payer_email text not null,
  payment_type text not null default 'project_escrow'
    check (payment_type in ('project_escrow', 'portfolio_pro', 'featured_listing')),
  payment_method text not null default 'qris'
    check (payment_method in ('qris', 'virtual_account', 'ewallet')),
  payment_channel text not null default 'QRIS All-Payment',
  amount numeric(14,2) not null check (amount >= 0),
  platform_fee numeric(14,2) not null default 0 check (platform_fee >= 0),
  total_amount numeric(14,2) not null check (total_amount > 0),
  status text not null default 'unpaid'
    check (status in ('unpaid', 'pending', 'paid', 'released', 'failed', 'refunded')),
  va_number text,
  payment_reference text,
  paid_at timestamptz,
  released_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Tabel Admin
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin',
  created_at timestamptz not null default now()
);

-- Trigger updated_at otomatis untuk applications
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_applications_updated on public.applications;
create trigger trg_applications_updated
before update on public.applications
for each row execute function public.touch_updated_at();

-- Row Level Security (RLS)
alter table public.projects enable row level security;
alter table public.students enable row level security;
alter table public.applications enable row level security;
alter table public.payments enable row level security;
alter table public.admin_users enable row level security;

-- Public boleh membaca proyek yang aktif
drop policy if exists "Public can read active projects" on public.projects;
create policy "Public can read active projects"
  on public.projects for select
  to anon, authenticated
  using (is_active = true);

-- Admin boleh mengelola semua tabel
drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects"
  on public.projects for all
  to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins manage students" on public.students;
create policy "Admins manage students"
  on public.students for all
  to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins manage applications" on public.applications;
create policy "Admins manage applications"
  on public.applications for all
  to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins manage payments" on public.payments;
create policy "Admins manage payments"
  on public.payments for all
  to authenticated
  using (exists(select 1 from public.admin_users a where a.user_id = auth.uid()))
  with check (exists(select 1 from public.admin_users a where a.user_id = auth.uid()));

drop policy if exists "Admins read self" on public.admin_users;
create policy "Admins read self"
  on public.admin_users for select
  to authenticated
  using (user_id = auth.uid());

-- ============================================================================
-- RPC FUNCTIONS (SECURITY DEFINER) — Melindungi data pribadi & menjaga integritas transaksi
-- ============================================================================

-- A. Mahasiswa mengambil proyek (menyimpan data mahasiswa + aplikasi + decrement slot atomik)
create or replace function public.apply_to_project(
  p_project_id uuid,
  p_student_name text,
  p_student_email text,
  p_student_phone text,
  p_university text,
  p_major text,
  p_semester integer default 5,
  p_portfolio_url text default '',
  p_motivation text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_project public.projects%rowtype;
  v_student_id uuid;
  v_app_id uuid;
  v_code text;
  v_email text;
begin
  v_email := lower(trim(coalesce(p_student_email, '')));
  if length(trim(coalesce(p_student_name, ''))) < 2 then
    raise exception 'Nama lengkap minimal 2 karakter.';
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Alamat email tidak valid.';
  end if;
  if length(regexp_replace(coalesce(p_student_phone, ''), '[^0-9]', '', 'g')) < 9 then
    raise exception 'Nomor WhatsApp harus valid (minimal 9 digit).';
  end if;
  if length(trim(coalesce(p_university, ''))) < 2 or length(trim(coalesce(p_major, ''))) < 2 then
    raise exception 'Nama kampus dan jurusan wajib diisi.';
  end if;

  select * into v_project
  from public.projects
  where id = p_project_id and is_active = true
  for update;

  if not found then
    raise exception 'Proyek tidak ditemukan atau sudah ditutup.';
  end if;
  if v_project.slots_filled >= v_project.slots_total then
    raise exception 'Slot proyek sudah penuh. Silakan pilih proyek lain.';
  end if;

  insert into public.students (full_name, email, phone, university, major, semester, portfolio_url)
  values (
    trim(p_student_name),
    v_email,
    trim(p_student_phone),
    trim(p_university),
    trim(p_major),
    greatest(1, least(14, coalesce(p_semester, 5))),
    nullif(trim(coalesce(p_portfolio_url, '')), '')
  )
  on conflict (email) do update set
    full_name = excluded.full_name,
    phone = excluded.phone,
    university = excluded.university,
    major = excluded.major,
    semester = excluded.semester,
    portfolio_url = coalesce(excluded.portfolio_url, public.students.portfolio_url)
  returning id into v_student_id;

  v_code := 'PRY-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8));

  insert into public.applications (
    application_code, project_id, student_id, student_name, student_email,
    student_phone, university, major, portfolio_url, motivation, status, payment_status
  )
  values (
    v_code, p_project_id, v_student_id, trim(p_student_name), v_email,
    trim(p_student_phone), trim(p_university), trim(p_major),
    nullif(trim(coalesce(p_portfolio_url, '')), ''),
    nullif(trim(coalesce(p_motivation, '')), ''),
    'in_progress',
    'unpaid'
  )
  returning id into v_app_id;

  update public.projects
  set slots_filled = slots_filled + 1
  where id = p_project_id;

  return jsonb_build_object(
    'id', v_app_id,
    'application_code', v_code,
    'project_id', v_project.id,
    'project_title', v_project.title,
    'partner_name', v_project.partner_name,
    'compensation_type', v_project.compensation_type,
    'budget_amount', v_project.budget_amount,
    'status', 'in_progress',
    'payment_status', 'unpaid',
    'created_at', now()
  );
exception
  when unique_violation then
    raise exception 'Email ini sudah mengambil proyek yang sama.';
end $$;

-- B. UMKM / Klien mempublikasikan proyek baru
create or replace function public.create_client_project(
  p_title text,
  p_category text,
  p_partner_type text,
  p_partner_name text,
  p_partner_contact text,
  p_location text,
  p_estimated_hours integer,
  p_level text,
  p_budget_amount numeric,
  p_slots_total integer,
  p_description text,
  p_portfolio_output text,
  p_skills text[] default '{}',
  p_is_featured boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_slug text;
  v_emoji text;
  v_comp text;
  v_budget numeric(14,2);
begin
  if length(trim(coalesce(p_title, ''))) < 5 then
    raise exception 'Judul proyek minimal 5 karakter.';
  end if;
  if length(trim(coalesce(p_partner_name, ''))) < 2 or length(trim(coalesce(p_partner_contact, ''))) < 5 then
    raise exception 'Nama mitra dan kontak wajib diisi.';
  end if;

  v_budget := greatest(0, coalesce(p_budget_amount, 0));
  v_comp := case when v_budget > 0 then 'paid' else 'social' end;
  v_emoji := case p_category
    when 'Web' then '💻'
    when 'Data' then '📊'
    when 'Desain' then '🎨'
    when 'Konten' then '📱'
    else '🚀'
  end;
  v_slug := regexp_replace(lower(trim(p_title)), '[^a-z0-9]+', '-', 'g') || '-' || substr(encode(gen_random_bytes(3), 'hex'), 1, 6);

  insert into public.projects (
    slug, emoji, title, category, partner_type, partner_name, partner_contact,
    location, estimated_hours, level, compensation_type, budget_amount,
    slots_total, slots_filled, description, portfolio_output, skills, is_featured, is_active
  )
  values (
    v_slug, v_emoji, trim(p_title), p_category, p_partner_type, trim(p_partner_name), trim(p_partner_contact),
    coalesce(nullif(trim(p_location), ''), 'Remote'),
    greatest(1, least(500, coalesce(p_estimated_hours, 12))),
    p_level, v_comp, v_budget,
    greatest(1, least(20, coalesce(p_slots_total, 2))), 0,
    trim(p_description), trim(p_portfolio_output),
    coalesce(p_skills, '{}'), coalesce(p_is_featured, false), true
  )
  returning id into v_id;

  return jsonb_build_object(
    'id', v_id,
    'slug', v_slug,
    'title', trim(p_title),
    'compensation_type', v_comp,
    'budget_amount', v_budget,
    'is_featured', coalesce(p_is_featured, false)
  );
end $$;

-- C. Lacak aplikasi & invoice berdasarkan kode aplikasi atau email
create or replace function public.lookup_application(
  p_query text
)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(jsonb_agg(row_data order by created_at desc), '[]'::jsonb)
  from (
    select
      a.id,
      a.application_code,
      a.project_id,
      p.title as project_title,
      p.emoji as project_emoji,
      p.category as project_category,
      p.partner_name,
      p.partner_type,
      p.compensation_type,
      p.budget_amount,
      p.portfolio_output,
      a.student_name,
      a.student_email,
      a.university,
      a.major,
      a.status,
      a.progress_note,
      a.submission_url,
      a.case_study_summary,
      a.client_rating,
      a.client_testimonial,
      a.payment_status,
      a.created_at,
      a.updated_at,
      (
        select jsonb_build_object(
          'id', pay.id,
          'invoice_code', pay.invoice_code,
          'payment_type', pay.payment_type,
          'payment_method', pay.payment_method,
          'payment_channel', pay.payment_channel,
          'amount', pay.amount,
          'platform_fee', pay.platform_fee,
          'total_amount', pay.total_amount,
          'status', pay.status,
          'va_number', pay.va_number,
          'payment_reference', pay.payment_reference,
          'paid_at', pay.paid_at,
          'released_at', pay.released_at
        )
        from public.payments pay
        where pay.application_id = a.id
        order by pay.created_at desc
        limit 1
      ) as latest_payment
    from public.applications a
    join public.projects p on p.id = a.project_id
    where upper(a.application_code) = upper(trim(p_query))
       or lower(a.student_email) = lower(trim(p_query))
  ) as row_data;
$$;

-- D. Mahasiswa mengirim check-in progres atau submit hasil akhir proyek
create or replace function public.submit_project_work(
  p_application_code text,
  p_student_email text,
  p_progress_note text,
  p_submission_url text default '',
  p_case_study_summary text default '',
  p_mark_ready_for_review boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_app public.applications%rowtype;
  v_next_status text;
begin
  select * into v_app
  from public.applications
  where upper(application_code) = upper(trim(p_application_code))
    and lower(student_email) = lower(trim(p_student_email))
  for update;

  if not found then
    raise exception 'Aplikasi tidak ditemukan. Periksa kode aplikasi dan email mahasiswa.';
  end if;

  if v_app.status = 'cancelled' then
    raise exception 'Aplikasi ini sudah dibatalkan.';
  end if;

  if p_mark_ready_for_review and length(trim(coalesce(p_submission_url, ''))) < 6 then
    raise exception 'Masukkan tautan hasil kerja (GitHub/Figma/Drive/Demo) untuk diajukan ke tahap review & pembayaran.';
  end if;

  v_next_status := case
    when v_app.status = 'paid' then 'paid'
    when p_mark_ready_for_review then 'payment_pending'
    else 'in_progress'
  end;

  update public.applications
  set
    progress_note = coalesce(nullif(trim(p_progress_note), ''), progress_note),
    submission_url = coalesce(nullif(trim(p_submission_url), ''), submission_url),
    case_study_summary = coalesce(nullif(trim(p_case_study_summary), ''), case_study_summary),
    status = v_next_status,
    payment_status = case when p_mark_ready_for_review and payment_status = 'unpaid' then 'pending' else payment_status end
  where id = v_app.id
  returning * into v_app;

  return jsonb_build_object(
    'id', v_app.id,
    'application_code', v_app.application_code,
    'status', v_app.status,
    'payment_status', v_app.payment_status,
    'submission_url', v_app.submission_url
  );
end $$;

-- E. Membuat Invoice Pembayaran (Nominal dihitung di server berdasarkan database)
create or replace function public.create_payment_invoice(
  p_application_code text default null,
  p_project_id uuid default null,
  p_payer_name text default '',
  p_payer_email text default '',
  p_payment_type text default 'project_escrow',
  p_payment_method text default 'qris',
  p_payment_channel text default 'QRIS All-Payment'
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_app public.applications%rowtype;
  v_proj public.projects%rowtype;
  v_amount numeric(14,2) := 0;
  v_fee numeric(14,2) := 0;
  v_total numeric(14,2) := 0;
  v_inv text;
  v_va text;
  v_pay_id uuid;
begin
  if p_payment_type not in ('project_escrow', 'portfolio_pro', 'featured_listing') then
    raise exception 'Jenis pembayaran tidak valid.';
  end if;
  if p_payment_method not in ('qris', 'virtual_account', 'ewallet') then
    raise exception 'Metode pembayaran tidak valid.';
  end if;

  if p_application_code is not null and trim(p_application_code) <> '' then
    select * into v_app from public.applications where upper(application_code) = upper(trim(p_application_code));
    if not found then
      raise exception 'Kode aplikasi tidak ditemukan.';
    end if;
    select * into v_proj from public.projects where id = v_app.project_id;
  elsif p_project_id is not null then
    select * into v_proj from public.projects where id = p_project_id;
    if not found then
      raise exception 'Proyek tidak ditemukan.';
    end if;
  else
    raise exception 'Pilih aplikasi atau proyek untuk membuat tagihan.';
  end if;

  if p_payment_type = 'project_escrow' then
    v_amount := coalesce(v_proj.budget_amount, 0);
    if v_amount <= 0 then
      raise exception 'Proyek sosial bernilai Rp0. Gunakan opsi Verifikasi Portofolio Pro jika ingin checkout sertifikat.';
    end if;
    v_fee := round(v_amount * 0.05, 0);
  elsif p_payment_type = 'portfolio_pro' then
    v_amount := 25000;
    v_fee := 2500;
  elsif p_payment_type = 'featured_listing' then
    v_amount := 50000;
    v_fee := 2500;
  end if;

  v_total := v_amount + v_fee;
  v_inv := 'INV-' || to_char(now(), 'YYMMDD') || '-' || upper(substr(encode(gen_random_bytes(3), 'hex'), 1, 6));
  v_va := case when p_payment_method = 'virtual_account'
    then '8808' || lpad((floor(random() * 9000000000) + 1000000000)::bigint::text, 10, '0')
    else null end;

  insert into public.payments (
    invoice_code, application_id, project_id, payer_name, payer_email,
    payment_type, payment_method, payment_channel, amount, platform_fee, total_amount,
    status, va_number
  )
  values (
    v_inv,
    v_app.id,
    v_proj.id,
    coalesce(nullif(trim(p_payer_name), ''), v_proj.partner_name, 'Pengguna ProyekIn'),
    coalesce(nullif(trim(p_payer_email), ''), v_app.student_email, v_proj.partner_contact),
    p_payment_type,
    p_payment_method,
    coalesce(nullif(trim(p_payment_channel), ''), 'QRIS All-Payment'),
    v_amount,
    v_fee,
    v_total,
    'pending',
    v_va
  )
  returning id into v_pay_id;

  if v_app.id is not null then
    update public.applications
    set payment_status = case when payment_status = 'unpaid' then 'pending' else payment_status end
    where id = v_app.id;
  end if;

  return jsonb_build_object(
    'id', v_pay_id,
    'invoice_code', v_inv,
    'project_title', v_proj.title,
    'application_code', v_app.application_code,
    'payment_type', p_payment_type,
    'payment_method', p_payment_method,
    'payment_channel', coalesce(nullif(trim(p_payment_channel), ''), 'QRIS All-Payment'),
    'amount', v_amount,
    'platform_fee', v_fee,
    'total_amount', v_total,
    'va_number', v_va,
    'status', 'pending'
  );
end $$;

-- F. Konfirmasi Pembayaran (Untuk MVP/Demo aktif langsung; di produksi panggil via Webhook Payment Gateway)
create or replace function public.confirm_payment(
  p_invoice_code text,
  p_payment_reference text default ''
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_pay public.payments%rowtype;
  v_ref text;
begin
  select * into v_pay
  from public.payments
  where upper(invoice_code) = upper(trim(p_invoice_code))
  for update;

  if not found then
    raise exception 'Invoice pembayaran tidak ditemukan.';
  end if;

  if v_pay.status in ('paid', 'released') then
    return jsonb_build_object(
      'invoice_code', v_pay.invoice_code,
      'status', v_pay.status,
      'total_amount', v_pay.total_amount,
      'paid_at', v_pay.paid_at,
      'payment_reference', v_pay.payment_reference
    );
  end if;

  v_ref := coalesce(
    nullif(trim(p_payment_reference), ''),
    'PG-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8))
  );

  update public.payments
  set
    status = 'paid',
    payment_reference = v_ref,
    paid_at = now()
  where id = v_pay.id
  returning * into v_pay;

  if v_pay.application_id is not null then
    update public.applications
    set
      payment_status = 'paid',
      status = case when status in ('submitted', 'in_progress', 'review', 'payment_pending') then 'paid' else status end
    where id = v_pay.application_id;
  end if;

  return jsonb_build_object(
    'invoice_code', v_pay.invoice_code,
    'status', v_pay.status,
    'total_amount', v_pay.total_amount,
    'paid_at', v_pay.paid_at,
    'payment_reference', v_pay.payment_reference
  );
end $$;

-- G. Statistik publik ringkas (tanpa membocorkan data pribadi)
create or replace function public.get_platform_stats()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'active_projects', (select count(*) from public.projects where is_active = true),
    'total_partners', (select count(distinct partner_name) from public.projects where is_active = true),
    'total_applications', (select count(*) from public.applications where status <> 'cancelled'),
    'paid_transactions', (select count(*) from public.payments where status in ('paid', 'released'))
  );
$$;

-- Hak akses eksekusi RPC untuk anon & authenticated
revoke all on function public.apply_to_project(uuid, text, text, text, text, text, integer, text, text) from public;
revoke all on function public.create_client_project(text, text, text, text, text, text, integer, text, numeric, integer, text, text, text[], boolean) from public;
revoke all on function public.lookup_application(text) from public;
revoke all on function public.submit_project_work(text, text, text, text, text, boolean) from public;
revoke all on function public.create_payment_invoice(text, uuid, text, text, text, text, text) from public;
revoke all on function public.confirm_payment(text, text) from public;
revoke all on function public.get_platform_stats() from public;

grant execute on function public.apply_to_project(uuid, text, text, text, text, text, integer, text, text) to anon, authenticated;
grant execute on function public.create_client_project(text, text, text, text, text, text, integer, text, numeric, integer, text, text, text[], boolean) to anon, authenticated;
grant execute on function public.lookup_application(text) to anon, authenticated;
grant execute on function public.submit_project_work(text, text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.create_payment_invoice(text, uuid, text, text, text, text, text) to anon, authenticated;
grant execute on function public.confirm_payment(text, text) to anon, authenticated;
grant execute on function public.get_platform_stats() to anon, authenticated;

-- ============================================================================
-- SEED DATA AWAL (8 Proyek Nyata UMKM, Komunitas, Lembaga Sosial)
-- ============================================================================
insert into public.projects (
  slug, emoji, title, category, partner_type, partner_name, partner_contact,
  location, estimated_hours, level, compensation_type, budget_amount,
  slots_total, slots_filled, description, portfolio_output, deliverables, skills, is_featured
) values
(
  'katalog-warung-kopi', '☕', 'Katalog online untuk warung kopi', 'Web', 'UMKM',
  'Kopi Pak Dedi', '081234560101', 'Semarang', 12, 'Pemula', 'paid', 350000,
  3, 1,
  'Buat katalog menu satu halaman yang cepat dibuka di HP lengkap dengan keranjang ringan dan tombol pesan langsung lewat WhatsApp.',
  'Situs statis responsif dan studi kasus peningkatan pesanan WhatsApp',
  array['Halaman menu responsif mobile-first', 'Integrasi tombol order WhatsApp otomatis', 'Dokumentasi panduan update harga'],
  array['HTML', 'CSS', 'Figma'], true
),
(
  'dashboard-bank-sampah', '♻️', 'Dashboard donasi & setoran bank sampah', 'Data', 'Komunitas',
  'Bank Sampah Lestari', '081234560102', 'Remote', 20, 'Menengah', 'paid', 500000,
  3, 2,
  'Rapikan catatan setoran warga dari spreadsheet menjadi rekap bulanan dan grafik kontribusi lingkungan yang mudah dibaca pengurus.',
  'Dashboard interaktif dan laporan dampak pengurangan sampah',
  array['Pembersihan data 6 bulan terakhir', 'Grafik tren setoran per kategori', 'Ringkasan insight bulanan'],
  array['Excel', 'Python', 'Chart'], false
),
(
  'rebranding-toko-batik', '🧵', 'Rebranding logo & kemasan toko batik', 'Desain', 'UMKM',
  'Batik Sekar Arum', '081234560103', 'Remote', 16, 'Pemula', 'paid', 400000,
  2, 0,
  'Perbarui logo, palet warna, label hangtag, dan template kemasan box agar toko batik keluarga tampil modern di marketplace.',
  'Panduan merek 4 halaman dan mockup kemasan siap cetak',
  array['3 opsi konsep logo', 'Brand guideline ringkas (warna & tipografi)', 'Mockup kemasan & stiker segel'],
  array['Illustrator', 'Figma'], true
),
(
  'konten-ig-panti-asuhan', '🏠', 'Konten Instagram panti asuhan', 'Konten', 'Lembaga sosial',
  'Panti Asuhan Harapan', '081234560104', 'Remote', 14, 'Pemula', 'social', 0,
  2, 1,
  'Susun kalender konten 1 bulan dan 12 desain unggahan carousel untuk kampanye transparansi program belajar & galang donasi.',
  'Kalender konten 30 hari dan laporan peningkatan jangkauan',
  array['Kalender konten 1 bulan', '12 template feed/carousel Canva', 'Copywriting caption ramah donatur'],
  array['Canva', 'Copywriting'], false
),
(
  'sistem-antrean-klinik-desa', '🏥', 'Sistem antrean digital klinik desa', 'Web', 'Lembaga sosial',
  'Klinik Sehat Mandiri', '081234560105', 'Jawa Tengah', 30, 'Lanjut', 'paid', 850000,
  3, 1,
  'Bangun formulir pendaftaran pasien harian dan tampilan layar nomor antrean real-time agar ruang tunggu tidak menumpuk.',
  'Aplikasi web antrean dan dokumentasi teknis arsitektur',
  array['Form pendaftaran & nomor antrean otomatis', 'Panel petugas panggil antrean', 'Panduan deployment & backup data'],
  array['JavaScript', 'Supabase'], true
),
(
  'analisis-penjualan-tb', '🧱', 'Analisis penjualan & stok toko bangunan', 'Data', 'UMKM',
  'TB Maju Jaya', '081234560106', 'Semarang', 18, 'Menengah', 'paid', 450000,
  2, 0,
  'Identifikasi produk paling laku, margin tertinggi, dan pola musim ramai dari data nota 1 tahun terakhir untuk cegah kehabisan stok.',
  'Notebook analisis dan rekomendasi reorder stok otomatis',
  array['Klasifikasi produk ABC/pareto', 'Analisis musim puncak penjualan', 'Daftar ambang batas reorder'],
  array['SQL', 'Python'], false
),
(
  'video-profil-koperasi', '🌾', 'Video profil & naskah koperasi petani', 'Konten', 'Komunitas',
  'Koperasi Tani Makmur', '081234560107', 'Temanggung', 22, 'Menengah', 'paid', 600000,
  2, 1,
  'Susun naskah dan edit video profil berdurasi 2 menit tentang proses panen kopi hingga pengemasan untuk presentasi mitra ritel.',
  'Video profil 1080p dan naskah storytelling produk',
  array['Naskah & storyboard 2 menit', 'Video final + subtitle Indonesia', 'Potongan vertical 30 detik untuk Reels'],
  array['Video', 'Editing'], false
),
(
  'ui-jadwal-ronda-digital', '🛡️', 'UI aplikasi jadwal ronda & iuran RW', 'Desain', 'Komunitas',
  'Karang Taruna RW 04', '081234560108', 'Remote', 15, 'Menengah', 'social', 0,
  2, 1,
  'Rancang alur dan layar aplikasi jadwal ronda warga serta pencatatan iuran keamanan untuk memudahkan koordinasi RT/RW.',
  'Prototipe interaktif Figma dan laporan hasil uji pengguna',
  array['User flow & wireframe', 'UI high-fidelity 10 layar', 'Ringkasan usability test 5 warga'],
  array['Figma', 'UX'], false
)
on conflict (slug) do nothing;

-- Setelah membuat akun admin di Supabase Authentication > Users, jalankan:
-- insert into public.admin_users(user_id) values ('PASTE-AUTH-USER-UUID-HERE');
