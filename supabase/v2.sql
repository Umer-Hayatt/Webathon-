-- Global Smile v2: Pakistan trip detail, appointment slots, AI aftercare chat.
-- Applied after schema.sql.

-- Trip detail snapshot (road fare, visits, companions, stay) for domestic bookings.
alter table public.cases add column if not exists trip jsonb;

-- ---------- Appointments ----------
alter table public.clinics add column if not exists working_days int[] not null default '{1,2,3,4,5,6}'; -- 0 = Sunday
alter table public.clinics add column if not exists open_time time not null default '10:00';
alter table public.clinics add column if not exists close_time time not null default '18:00';
alter table public.clinics add column if not exists slot_minutes int not null default 30 check (slot_minutes between 10 and 180);
alter table public.cases add column if not exists appointment_at timestamptz;

-- One patient per slot per clinic (declined cases free the slot).
create unique index if not exists cases_one_per_slot on public.cases (clinic_id, appointment_at)
  where appointment_at is not null and stage <> 'declined';

-- Patients can't read other patients' cases, so expose only the taken times.
create or replace function public.clinic_taken_slots(p_clinic uuid, p_from timestamptz, p_to timestamptz)
returns setof timestamptz language sql stable security definer set search_path = public as $$
  select appointment_at from public.cases
  where clinic_id = p_clinic and appointment_at >= p_from and appointment_at < p_to and stage <> 'declined';
$$;
grant execute on function public.clinic_taken_slots(uuid, timestamptz, timestamptz) to anon, authenticated;

-- ---------- AI aftercare chat ----------
alter table public.cases add column if not exists doctor_brief text default ''; -- what the doctor tells the AI
alter table public.cases add column if not exists needs_doctor boolean not null default false; -- red flag raised

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.cases(id) on delete cascade,
  sender text not null check (sender in ('patient','ai','doctor')),
  body text not null,
  flagged boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_case on public.chat_messages (case_id, created_at);
alter table public.chat_messages enable row level security;

drop policy if exists "chat: case parties read" on public.chat_messages;
create policy "chat: case parties read" on public.chat_messages for select using (public.can_see_case(case_id));

drop policy if exists "chat: patient writes own case" on public.chat_messages;
create policy "chat: patient writes own case" on public.chat_messages for insert with check (
  sender in ('patient','ai')
  and exists (select 1 from public.cases c where c.id = case_id and c.patient_id = auth.uid())
);

drop policy if exists "chat: clinic writes" on public.chat_messages;
create policy "chat: clinic writes" on public.chat_messages for insert with check (
  sender = 'doctor'
  and exists (select 1 from public.cases c where c.id = case_id and public.owns_clinic(c.clinic_id))
);

-- Patient may raise the red flag on their own case; clinic may clear it.
create or replace function public.set_needs_doctor(p_case uuid, p_value boolean) returns void
language plpgsql security definer set search_path = public as $$
declare c public.cases;
begin
  select * into c from public.cases where id = p_case;
  if c.id is null then raise exception 'Case not found'; end if;
  if p_value and c.patient_id = auth.uid() then
    update public.cases set needs_doctor = true where id = p_case;
  elsif public.owns_clinic(c.clinic_id) then
    update public.cases set needs_doctor = p_value where id = p_case;
  else
    raise exception 'Not allowed';
  end if;
end $$;
grant execute on function public.set_needs_doctor(uuid, boolean) to authenticated;

-- Doctor briefs the AI about this patient's issue.
create or replace function public.set_doctor_brief(p_case uuid, p_brief text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.cases c where c.id = p_case and public.owns_clinic(c.clinic_id)) then
    raise exception 'Only this clinic can brief the AI';
  end if;
  update public.cases set doctor_brief = coalesce(p_brief, '') where id = p_case;
end $$;
grant execute on function public.set_doctor_brief(uuid, text) to authenticated;

-- Doctor blocks a slot (break, leave). Blocked and booked times are both "taken" for patients.
create table if not exists public.clinic_blocks (
  id uuid primary key default gen_random_uuid(),
  clinic_id uuid not null references public.clinics(id) on delete cascade,
  starts_at timestamptz not null,
  unique (clinic_id, starts_at)
);
alter table public.clinic_blocks enable row level security;
drop policy if exists "blocks: owner manages" on public.clinic_blocks;
create policy "blocks: owner manages" on public.clinic_blocks for all
  using (public.owns_clinic(clinic_id)) with check (public.owns_clinic(clinic_id));

create or replace function public.clinic_taken_slots(p_clinic uuid, p_from timestamptz, p_to timestamptz)
returns setof timestamptz language sql stable security definer set search_path = public as $$
  select appointment_at from public.cases
  where clinic_id = p_clinic and appointment_at >= p_from and appointment_at < p_to and stage <> 'declined'
  union
  select starts_at from public.clinic_blocks
  where clinic_id = p_clinic and starts_at >= p_from and starts_at < p_to;
$$;
