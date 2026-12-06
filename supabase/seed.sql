-- Demo seed. All demo accounts use password: Demo1234!
-- admin@globalsmile.test (admin)
-- dr.ali@globalsmile.test     SmileCraft Islamabad (Pakistan)
-- dr.hina@globalsmile.test    Lahore Dental Studio (Pakistan)
-- dr.mehmet@globalsmile.test  Istanbul Dental Centre (Turkey)
-- dr.somchai@globalsmile.test Bangkok Smile Hospital (Thailand)
-- dr.sara@globalsmile.test    Pearl Dental Dubai (UAE)
-- dr.omar@globalsmile.test    Karachi Dental Care (PENDING: for the admin demo)
-- sarah@globalsmile.test      patient, London, UK
-- bilal@globalsmile.test      patient, Quetta, Pakistan

create or replace function pg_temp.mk_user(p_email text, p_meta jsonb) returns uuid language plpgsql as $$
declare uid uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', p_email,
    extensions.crypt('Demo1234!', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', p_meta, now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, jsonb_build_object('sub', uid::text, 'email', p_email, 'email_verified', true), 'email', uid::text, now(), now(), now());
  return uid;
end $$;

create or replace function pg_temp.mk_clinic(p_owner uuid, p_name text, p_city text, p_country text, p_doc text, p_years int,
  p_hotel numeric, p_badges text[], p_desc text, p_phone text, p_status text, p_mult numeric) returns uuid language plpgsql as $$
declare cid uuid;
begin
  insert into public.clinics (owner_id, name, city, country, doctor_name, years_experience, hotel_per_night, hygiene_badges, description, phone, status)
  values (p_owner, p_name, p_city, p_country, p_doc, p_years, p_hotel, p_badges, p_desc, p_phone, p_status) returning id into cid;
  insert into public.clinic_prices (clinic_id, treatment, price_usd)
  select cid, t, round(b * p_mult / 10) * 10 from (values
    ('Dental Implant', 4500), ('Veneers (per tooth)', 1500), ('Braces', 6000), ('Root Canal', 1400),
    ('Crown', 1500), ('Teeth Whitening', 700), ('Gum Treatment', 1200), ('Full Smile Makeover', 15000)) v(t, b);
  return cid;
end $$;

do $$
declare
  a uuid; d1 uuid; d2 uuid; d3 uuid; d4 uuid; d5 uuid; d6 uuid; p1 uuid; p2 uuid;
  k1 uuid; k2 uuid; k3 uuid; k4 uuid; k5 uuid; c1 uuid; c2 uuid; c3 uuid;
begin
  a  := pg_temp.mk_user('admin@globalsmile.test', '{"full_name":"Platform Admin","role":"patient"}');
  update public.profiles set role = 'admin' where id = a;
  d1 := pg_temp.mk_user('dr.ali@globalsmile.test', '{"full_name":"Dr. Ali Raza","role":"doctor","phone":"+92 300 1234567"}');
  d2 := pg_temp.mk_user('dr.hina@globalsmile.test', '{"full_name":"Dr. Hina Malik","role":"doctor"}');
  d3 := pg_temp.mk_user('dr.mehmet@globalsmile.test', '{"full_name":"Dr. Mehmet Yilmaz","role":"doctor"}');
  d4 := pg_temp.mk_user('dr.somchai@globalsmile.test', '{"full_name":"Dr. Somchai Rattana","role":"doctor"}');
  d5 := pg_temp.mk_user('dr.sara@globalsmile.test', '{"full_name":"Dr. Sara Haddad","role":"doctor"}');
  d6 := pg_temp.mk_user('dr.omar@globalsmile.test', '{"full_name":"Dr. Omar Siddiqui","role":"doctor"}');
  p1 := pg_temp.mk_user('sarah@globalsmile.test', '{"full_name":"Sarah Ahmed","role":"patient","home_country":"United Kingdom","city":"London","phone":"+44 7700 900123"}');
  p2 := pg_temp.mk_user('bilal@globalsmile.test', '{"full_name":"Bilal Khan","role":"patient","home_country":"Pakistan","city":"Quetta","phone":"+92 333 7654321"}');

  k1 := pg_temp.mk_clinic(d1, 'SmileCraft Islamabad', 'Islamabad', 'Pakistan', 'Dr. Ali Raza', 14, 45,
    array['Autoclave sterilisation','Single-use instruments','PMDC / national licence','Digital low-radiation X-ray','English-speaking staff','Airport pickup'],
    'Implant and cosmetic dentistry centre in F-7 Islamabad, treating patients from the UK and Gulf since 2012. Airport pickup and partner hotel included.',
    '+92 300 1234567', 'approved', 0.145);
  k2 := pg_temp.mk_clinic(d2, 'Lahore Dental Studio', 'Lahore', 'Pakistan', 'Dr. Hina Malik', 9, 35,
    array['Autoclave sterilisation','PMDC / national licence','Certified implant brands','English-speaking staff'],
    'Family and orthodontic clinic in Gulberg, Lahore. Known for braces and smile makeovers at honest prices.',
    '+92 321 5550000', 'approved', 0.13);
  k3 := pg_temp.mk_clinic(d3, 'Istanbul Dental Centre', 'Istanbul', 'Turkey', 'Dr. Mehmet Yilmaz', 18, 70,
    array['Autoclave sterilisation','Single-use instruments','ISO 9001 certified','Certified implant brands','English-speaking staff','Airport pickup'],
    'Europe''s dental tourism capital: full smile makeovers and implants with all-inclusive hotel packages.',
    '+90 212 555 0101', 'approved', 0.3);
  k4 := pg_temp.mk_clinic(d4, 'Bangkok Smile Hospital', 'Bangkok', 'Thailand', 'Dr. Somchai Rattana', 20, 55,
    array['Autoclave sterilisation','ISO 9001 certified','Digital low-radiation X-ray','English-speaking staff'],
    'JCI-style dental hospital in Sukhumvit with 40 chairs and same-day crowns.',
    '+66 2 555 0199', 'approved', 0.32);
  k5 := pg_temp.mk_clinic(d5, 'Pearl Dental Dubai', 'Dubai', 'United Arab Emirates', 'Dr. Sara Haddad', 12, 120,
    array['Autoclave sterilisation','Single-use instruments','ISO 9001 certified','Certified implant brands','Digital low-radiation X-ray'],
    'Premium specialist clinic in Dubai Healthcare City. Advanced and complex cases referred from Pakistan.',
    '+971 4 555 0177', 'approved', 0.55);
  perform pg_temp.mk_clinic(d6, 'Karachi Dental Care', 'Karachi', 'Pakistan', 'Dr. Omar Siddiqui', 7, 50,
    array['Autoclave sterilisation','PMDC / national licence'],
    'New clinic in DHA Karachi offering implants and root canals.', '+92 300 9998888', 'pending', 0.14);

  -- Sarah (UK) → SmileCraft Islamabad, implant, currently in treatment
  insert into public.cases (patient_id, clinic_id, treatment, home_country, home_cost, clinic_cost, travel_cost, total_cost, savings, note, stage, created_at)
  values (p1, k1, 'Dental Implant', 'United Kingdom', 3240, 650, 1005, 1655, 1585, 'Missing lower left molar. Free to travel in early January.', 'treatment', now() - interval '6 days')
  returning id into c1;
  insert into public.case_events (case_id, stage, note, created_by, created_at) values
    (c1, 'consultation', 'Video consultation done. CBCT scan reviewed, bone density good for a single implant.', d1, now() - interval '5 days'),
    (c1, 'treatment', 'Patient arrived. Implant placed in lower left first molar (Straumann). Crown fitting in 5 days.', d1, now() - interval '1 day');

  -- Bilal (Quetta) → Lahore, braces, completed with a review
  insert into public.cases (patient_id, clinic_id, treatment, home_country, home_cost, clinic_cost, travel_cost, total_cost, savings, note, stage, created_at)
  values (p2, k2, 'Braces', 'Pakistan', 720, 780, 195, 975, -255, 'Crooked front teeth; no orthodontist in Quetta.', 'completed', now() - interval '60 days')
  returning id into c2;
  insert into public.case_events (case_id, stage, note, created_by, created_at) values
    (c2, 'consultation', 'Ceramic braces planned, 12-month course with monthly online check-ins.', d2, now() - interval '58 days'),
    (c2, 'treatment', 'Braces fitted.', d2, now() - interval '55 days'),
    (c2, 'recovery', 'Mild soreness expected for a week.', d2, now() - interval '54 days'),
    (c2, 'follow_up', 'Wire tightened, progress excellent.', d2, now() - interval '20 days'),
    (c2, 'completed', 'Plan on track; remote monitoring continues.', d2, now() - interval '10 days');
  insert into public.reviews (case_id, clinic_id, patient_id, rating, comment)
  values (c2, k2, p2, 5, 'Saved me months of waiting. Dr. Hina explained every step and the timeline updates were great.');

  -- Bilal → Dubai (Pakistan → abroad), new request
  insert into public.cases (patient_id, clinic_id, treatment, home_country, home_cost, clinic_cost, travel_cost, total_cost, savings, note, stage, created_at)
  values (p2, k5, 'Full Smile Makeover', 'Pakistan', 1800, 8250, 1150, 9400, -7600, 'Want a specialist for a complex full-mouth case.', 'requested', now() - interval '2 hours')
  returning id into c3;

  -- extra reviews for ratings
  insert into public.cases (patient_id, clinic_id, treatment, home_country, home_cost, clinic_cost, travel_cost, total_cost, savings, stage)
  values (p1, k3, 'Teeth Whitening', 'United Kingdom', 500, 210, 520, 730, -230, 'completed') returning id into c3;
  insert into public.reviews (case_id, clinic_id, patient_id, rating, comment) values (c3, k3, p1, 4, 'Very professional, spotless clinic. Hotel transfer was a bit late.');
end $$;
