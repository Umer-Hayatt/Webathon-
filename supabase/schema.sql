-- Global Smile schema: roles, clinics, cases, timeline, aftercare, reviews.
-- Applied to Supabase project "global-smile". Re-runnable on an empty DB.

-- ========== TABLES ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  role text not null default 'patient' check (role in ('patient','doctor','admin')),
  home_country text,
  city text,
  phone text,
  created_at timestamptz not null default now()
);

create table public.clinics (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  name text not null,
  city text not null,
  country text not null,
  description text default '',
  phone text,
  doctor_name text,
  years_experience int default 0,
  hygiene_badges text[] not null default '{}',
  hotel_per_night numeric not null default 40,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);

create table public.clinic_prices (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  treatment text not null,
  price_usd numeric not null check (price_usd >= 0),
  unique (clinic_id, treatment)
);

create table public.cases (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles(id) on delete cascade,
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  treatment text not null,
  home_country text not null,
  home_cost numeric not null,
  clinic_cost numeric not null,
  travel_cost numeric not null,
  total_cost numeric not null,
  savings numeric not null,
  note text default '',
  stage text not null default 'requested'
    check (stage in ('requested','consultation','treatment','recovery','follow_up','completed','declined')),
  created_at timestamptz not null default now()
);

create table public.case_events (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  stage text not null,
  note text default '',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  body text not null,
  ai_generated boolean not null default false,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null unique references public.cases(id) on delete cascade,
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  patient_id uuid not null references public.profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text default '',
  created_at timestamptz not null default now()
);

create index on public.cases (clinic_id);
create index on public.cases (patient_id);
create index on public.case_events (case_id);
create index on public.messages (case_id);
create index on public.reviews (clinic_id);
create index on public.clinic_prices (clinic_id);

-- ========== HELPERS ==========
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.owns_clinic(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clinics where id = cid and owner_id = auth.uid())
$$;

create or replace function public.can_see_case(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.cases c
    join public.clinics k on k.id = c.clinic_id
    where c.id = cid and (c.patient_id = auth.uid() or k.owner_id = auth.uid())
  ) or public.is_admin()
$$;

-- New auth user -> profile (role only patient|doctor from sign-up; admin is set by SQL)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, email, role, home_country, city, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    case when new.raw_user_meta_data->>'role' = 'doctor' then 'doctor' else 'patient' end,
    new.raw_user_meta_data->>'home_country',
    new.raw_user_meta_data->>'city',
    new.raw_user_meta_data->>'phone'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Only admins can change a clinic's status; new clinics start pending.
create or replace function public.guard_clinic_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then new.status := 'pending';
    else new.status := old.status; end if;
  end if;
  return new;
end $$;
create trigger clinics_guard_status before insert or update on public.clinics
  for each row execute function public.guard_clinic_status();

-- Profiles: users can't promote themselves.
create or replace function public.guard_profile_role() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then new.role := old.role; end if;
  return new;
end $$;
create trigger profiles_guard_role before update on public.profiles
  for each row execute function public.guard_profile_role();

-- New case -> stage 'requested' + first timeline event.
create or replace function public.on_case_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.case_events (case_id, stage, note, created_by)
  values (new.id, 'requested', coalesce(nullif(new.note, ''), 'Consultation requested'), new.patient_id);
  return new;
end $$;
create trigger cases_after_insert after insert on public.cases
  for each row execute function public.on_case_created();

create or replace function public.force_requested() returns trigger
language plpgsql as $$ begin if auth.uid() is not null then new.stage := 'requested'; end if; return new; end $$;
create trigger cases_before_insert before insert on public.cases
  for each row execute function public.force_requested();

-- Case lifecycle: the only way a stage changes. One step forward, own clinic only.
create or replace function public.advance_case(p_case uuid, p_note text default '', p_decline boolean default false)
returns text language plpgsql security definer set search_path = public as $$
declare
  c public.cases;
  stages text[] := array['requested','consultation','treatment','recovery','follow_up','completed'];
  idx int;
  nxt text;
begin
  select * into c from public.cases where id = p_case;
  if not found then raise exception 'Case not found'; end if;
  if not public.owns_clinic(c.clinic_id) then raise exception 'Only this clinic can update the case'; end if;
  if c.stage in ('completed','declined') then raise exception 'Case is already closed'; end if;
  if p_decline then
    if c.stage <> 'requested' then raise exception 'Only new requests can be declined'; end if;
    nxt := 'declined';
  else
    idx := array_position(stages, c.stage);
    nxt := stages[idx + 1];
  end if;
  update public.cases set stage = nxt where id = p_case;
  insert into public.case_events (case_id, stage, note, created_by) values (p_case, nxt, coalesce(p_note, ''), auth.uid());
  return nxt;
end $$;

-- Public clinic stats (rating avg/count, completed cases)
create or replace view public.clinic_stats as
  select k.id as clinic_id,
         coalesce(round(avg(r.rating)::numeric, 1), 0) as avg_rating,
         count(r.id) as review_count
  from public.clinics k left join public.reviews r on r.clinic_id = k.id
  where k.status = 'approved'
  group by k.id;

-- ========== RLS ==========
alter table public.profiles enable row level security;
alter table public.clinics enable row level security;
alter table public.clinic_prices enable row level security;
alter table public.cases enable row level security;
alter table public.case_events enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;

-- profiles
create policy "profiles: self, admin, or clinic seeing its patients" on public.profiles for select using (
  id = auth.uid() or public.is_admin()
  or exists (select 1 from public.cases c join public.clinics k on k.id = c.clinic_id
             where c.patient_id = profiles.id and k.owner_id = auth.uid())
);
create policy "profiles: update self" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- clinics
create policy "clinics: approved are public" on public.clinics for select using (
  status = 'approved' or owner_id = auth.uid() or public.is_admin()
);
create policy "clinics: doctors register their own" on public.clinics for insert with check (
  owner_id = auth.uid() and public.my_role() = 'doctor'
);
create policy "clinics: owner or admin updates" on public.clinics for update using (owner_id = auth.uid() or public.is_admin());

-- clinic_prices
create policy "prices: public read" on public.clinic_prices for select using (true);
create policy "prices: owner writes" on public.clinic_prices for all
  using (public.owns_clinic(clinic_id)) with check (public.owns_clinic(clinic_id));

-- cases
create policy "cases: patient, clinic, admin read" on public.cases for select using (
  patient_id = auth.uid() or public.owns_clinic(clinic_id) or public.is_admin()
);
create policy "cases: patient books" on public.cases for insert with check (
  patient_id = auth.uid() and public.my_role() = 'patient'
  and exists (select 1 from public.clinics k where k.id = clinic_id and k.status = 'approved')
);

-- case_events (writes only via trigger / advance_case)
create policy "events: read with case" on public.case_events for select using (public.can_see_case(case_id));

-- messages
create policy "messages: read with case" on public.messages for select using (public.can_see_case(case_id));
create policy "messages: clinic sends" on public.messages for insert with check (
  created_by = auth.uid()
  and exists (select 1 from public.cases c where c.id = case_id and public.owns_clinic(c.clinic_id))
);

-- reviews
create policy "reviews: public read" on public.reviews for select using (true);
create policy "reviews: patient reviews completed case" on public.reviews for insert with check (
  patient_id = auth.uid()
  and exists (select 1 from public.cases c where c.id = case_id and c.patient_id = auth.uid()
              and c.stage = 'completed' and c.clinic_id = reviews.clinic_id)
);

grant select on public.clinic_stats to anon, authenticated;
grant execute on function public.advance_case(uuid, text, boolean) to authenticated;
