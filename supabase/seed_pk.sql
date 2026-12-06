-- v2 demo seed: more Pakistani clinics so a patient anywhere in Pakistan finds one nearby.
-- Same demo password as seed.sql. Run after seed.sql (needs its pg_temp helpers: paste them first).
-- dr.usman@globalsmile.test   Sargodha Family Dental
-- dr.ayesha@globalsmile.test  Faisalabad Smile Clinic
-- dr.kamran@globalsmile.test  Pindi Dental Point (Rawalpindi)
-- dr.fatima@globalsmile.test  Multan Dental Care
-- dr.zubair@globalsmile.test  Peshawar Dental Hospital

do $$
declare d uuid;
begin
  d := pg_temp.mk_user('dr.usman@globalsmile.test', '{"full_name":"Dr. Usman Tariq","role":"doctor","phone":"+92 301 4440001"}');
  perform pg_temp.mk_clinic(d, 'Sargodha Family Dental', 'Sargodha', 'Pakistan', 'Dr. Usman Tariq', 11, 15,
    array['Autoclave sterilisation','Single-use instruments','PMDC / national licence'],
    'Family dentistry on University Road, Sargodha. Root canals, crowns and extractions for patients from Khushab, Jauharabad and Mianwali.',
    '+92 301 4440001', 'approved', 0.09);
  d := pg_temp.mk_user('dr.ayesha@globalsmile.test', '{"full_name":"Dr. Ayesha Noor","role":"doctor"}');
  perform pg_temp.mk_clinic(d, 'Faisalabad Smile Clinic', 'Faisalabad', 'Pakistan', 'Dr. Ayesha Noor', 13, 18,
    array['Autoclave sterilisation','PMDC / national licence','Digital low-radiation X-ray','Certified implant brands'],
    'Implants and braces in D Ground, Faisalabad. Evening slots for working patients.',
    '+92 302 5550002', 'approved', 0.11);
  d := pg_temp.mk_user('dr.kamran@globalsmile.test', '{"full_name":"Dr. Kamran Shah","role":"doctor"}');
  perform pg_temp.mk_clinic(d, 'Pindi Dental Point', 'Rawalpindi', 'Pakistan', 'Dr. Kamran Shah', 8, 18,
    array['Autoclave sterilisation','Single-use instruments','PMDC / national licence'],
    'Affordable dental care near Saddar, Rawalpindi. Walk-in emergencies for tooth pain.',
    '+92 303 6660003', 'approved', 0.1);
  d := pg_temp.mk_user('dr.fatima@globalsmile.test', '{"full_name":"Dr. Fatima Javed","role":"doctor"}');
  perform pg_temp.mk_clinic(d, 'Multan Dental Care', 'Multan', 'Pakistan', 'Dr. Fatima Javed', 15, 16,
    array['Autoclave sterilisation','PMDC / national licence','Digital low-radiation X-ray'],
    'Serving South Punjab from Gulgasht Colony, Multan. Female dentist available.',
    '+92 304 7770004', 'approved', 0.1);
  d := pg_temp.mk_user('dr.zubair@globalsmile.test', '{"full_name":"Dr. Zubair Khan","role":"doctor"}');
  perform pg_temp.mk_clinic(d, 'Peshawar Dental Hospital', 'Peshawar', 'Pakistan', 'Dr. Zubair Khan', 17, 16,
    array['Autoclave sterilisation','Single-use instruments','PMDC / national licence','Certified implant brands'],
    'Multi-chair dental hospital in University Town, Peshawar. Pashto and Urdu speaking staff.',
    '+92 305 8880005', 'approved', 0.1);
end $$;
