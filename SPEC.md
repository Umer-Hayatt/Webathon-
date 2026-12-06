# Global Smile — Spec

> Air Webathon '26 · build window 10:00–12:00 · code freeze 11:40
> Status: ready-for-agent

## Problem Statement

Dental clinics (in Pakistan and similar lower-cost markets) could win patients from abroad and other cities — people for whom implants, veneers or braces cost 3–10× more at home — but those patients don't book. They can't tell what the trip will really cost once flights and hotel are added, they don't trust a clinic they've never seen (hygiene, process, what happens after they fly home), and clinics have no tool to turn interest into a tracked case. Clinics lose these patients and do aftercare by hand, if at all.

Patients, on their side, have no single place to compare total trip cost across clinics, book, follow their treatment step by step, and receive aftercare instructions once they are home.

## Solution

Global Smile is a subscription platform for dental clinics (B2B SaaS: clinics pay, patients use it free). It has two logged-in sides:

- **Patients** sign up, use the **Dental Tourism Calculator** to compare the cost of a treatment at home against the total cost (treatment + flights + hotel) at each listed clinic, and book a consultation, which creates a **Case**. They then follow their case on a live **Transparency Timeline**, see the clinic's **hygiene standards**, and receive **AI aftercare messages** in an inbox.
- **Doctors** (one account per clinic) see incoming cases for their clinic, accept them, move them through timeline stages with notes, manage their clinic's treatment prices, and generate personalised aftercare messages with AI (Gemini). Each message can also be sent through a WhatsApp share link.

## Glossary

- **Clinic** — a dental practice subscribed to Global Smile. Has prices, a city/country and hygiene badges.
- **Doctor** — a user with role `doctor`, linked to exactly one Clinic.
- **Patient** — a user with role `patient`, with a home country.
- **Treatment** — one of a fixed list: Dental Implant, Veneers (per tooth), Braces, Root Canal, Teeth Whitening, Crown.
- **Quote** — calculator result: home cost vs. clinic price + flight + hotel, with savings.
- **Case** — one patient's treatment at one clinic. Has a current Stage.
- **Stage** — `requested → consultation → treatment → recovery → follow_up → completed`.
- **Case Event** — a timeline entry (stage change + optional note).
- **Aftercare Message** — AI-written follow-up text attached to a case.

## User Stories

### Accounts and access
1. As a visitor, I want a landing page explaining Global Smile, so that I understand the value before signing up.
2. As a visitor, I want to sign up as either a patient or a clinic doctor, so that I get the right experience.
3. As a patient signing up, I want to enter my name and home country, so that quotes are calculated against my home prices.
4. As a doctor signing up, I want to pick (or create) my clinic, so that I only see my clinic's cases.
5. As a user, I want to log in with email and password, so that my data is private.
6. As a user, I want to land on my role's dashboard after login, so that I don't see screens meant for the other role.
7. As a patient, I want to be blocked from doctor pages, so that the system stays trustworthy.
8. As a doctor, I want to be blocked from other clinics' cases, so that patient data stays private.
9. As a user, I want to log out, so that I can use a shared device safely.

### Calculator and quotes (patient)
10. As a patient, I want to choose a treatment from a list, so that I get a relevant quote.
11. As a patient, I want my home country pre-filled from my profile but changeable, so that I can compare against different places.
12. As a patient, I want to see what the treatment costs in my home country, so that I have a baseline.
13. As a patient, I want to see every clinic's total trip cost (treatment + return flight + hotel nights), so that I compare real totals rather than headline prices.
14. As a patient, I want to see how much I save with each clinic, in money and percent, so that the decision is obvious.
15. As a patient, I want clinics sorted by savings, so that the best deal is on top.
16. As a patient, I want to see each clinic's city and hygiene badges next to its quote, so that price and trust appear side by side.
17. As a patient, I want to book a consultation from a quote, so that the clinic receives my case with the quoted numbers.
18. As a patient, I want to add a short note when booking (symptoms, preferred dates), so that the doctor has context.

### Transparency (patient)
19. As a patient, I want a list of my cases with their current stage, so that I know where each one stands.
20. As a patient, I want a step-by-step timeline for a case showing completed, current and upcoming stages, so that I always know what happens next.
21. As a patient, I want to see the doctor's note on each stage, so that I understand what was done.
22. As a patient, I want to see the clinic's hygiene standards (sterilisation, certified materials, licensing and so on), so that I trust the clinic.
23. As a patient, I want to see the quote my case was booked with, so that there are no surprise costs.

### Case management (doctor)
24. As a doctor, I want a dashboard listing my clinic's cases grouped or filtered by stage, so that I can see my pipeline at a glance.
25. As a doctor, I want to see new (requested) cases highlighted, so that I respond quickly.
26. As a doctor, I want to open a case and see the patient, treatment, quote and booking note, so that I have full context.
27. As a doctor, I want to accept a requested case (move it to consultation), so that the patient knows it has been picked up.
28. As a doctor, I want to advance a case to the next stage with a note, so that the patient's timeline updates.
29. As a doctor, I want each stage change recorded with a time, so that there is an audit trail.
30. As a doctor, I want summary counts (new cases, active cases, completed), so that I see how my clinic is doing.

### Clinic settings (doctor)
31. As a doctor, I want to set my clinic's price for each treatment, so that patient quotes are accurate.
32. As a doctor, I want to edit my clinic's hygiene badges, so that patients see my standards.

### AI aftercare
33. As a doctor, I want to generate an aftercare message for a case in follow-up or recovery, so that I don't write instructions by hand.
34. As a doctor, I want the AI message tailored to the treatment, the patient's name and my stage notes, so that it is specific rather than generic.
35. As a doctor, I want to edit the generated text before sending, so that I stay in control of medical advice.
36. As a doctor, I want to send the message to the patient's in-app inbox, so that it is stored with the case.
37. As a doctor, I want a "Send via WhatsApp" button with the message pre-filled, so that I can reach the patient on their phone.
38. As a patient, I want an inbox of aftercare messages, so that I can re-read instructions at home.
39. As a patient, I want to see aftercare messages on the case timeline, so that everything about the case is in one place.

### Demo readiness
40. As a presenter, I want seeded clinics, a doctor account and a patient account with a case already in progress, so that the demo never starts from an empty screen.
41. As a presenter, I want the app deployed on a public URL, so that judges see a live system.

## Implementation Decisions

- **App shape:** a single Next.js app (App Router, **JavaScript, not TypeScript**), styled with Tailwind and shadcn/ui, deployed on the team's Vercel from the team's GitHub repo. No separate backend service.
- **Auth and data:** Supabase (the team's own project). Supabase Auth email/password for both roles. Row Level Security on every table.
- **Roles:** a `profiles` row per auth user: `id (= auth uid), full_name, role ('patient' | 'doctor'), home_country, clinic_id (doctor only)`. Route groups `/patient/*` and `/doctor/*`; middleware or the layout reads the profile role and redirects anyone who isn't allowed.
- **Schema:**
  - `clinics`: id, name, city, country, description, hygiene_badges (text array), flight_cost_from (jsonb keyed by home country), hotel_per_night
  - `clinic_prices`: clinic_id, treatment, price_usd, nights_needed (unique on clinic_id + treatment)
  - `cases`: id, patient_id, clinic_id, treatment, home_country, home_cost, clinic_cost, travel_cost, total_cost, savings, note, stage, created_at
  - `case_events`: id, case_id, stage, note, created_by, created_at
  - `messages`: id, case_id, body, created_by, created_at
- **Home-country prices** are a constant table in code (treatment × {UK, USA, UAE, Saudi Arabia, Canada, Australia}). Clinic prices live in the database so doctors can edit them. Flight cost per (clinic, home country) and hotel per night are seeded demo values. No live price or flight APIs.
- **Quote module (the deep module):** one pure function, `quote({ treatment, homeCountry, clinics })`, that returns a sorted list of `{ clinic, homeCost, clinicCost, travelCost, totalCost, savings, savingsPct }`. It is used by the calculator page and, when a case is booked, to snapshot the numbers onto the case. Booking stores the snapshot so later price edits don't change past quotes.
- **Case lifecycle module:** one function owns stage transitions: `advanceCase(caseId, note)` moves to the next stage in the fixed order and writes a `case_events` row. Only the owning clinic's doctor may call it. Stages can't be skipped or reversed.
- **Server actions / route handlers:**
  - `POST book` (patient): treatment + clinic + note → creates a case at stage `requested`, using the quote snapshot, plus the first event.
  - `POST advance` (doctor): caseId + note → next stage + event.
  - `POST aftercare/generate` (doctor): caseId → returns a draft text. Not saved yet.
  - `POST aftercare/send` (doctor): caseId + body → saves a `messages` row.
  - `PUT clinic/prices` and `PUT clinic/badges` (doctor, own clinic only).
- **AI:** Google Gemini (free tier, flash model) called only on the server; the key is a Vercel environment variable and never reaches the client. The prompt includes the treatment, the patient's first name, the clinic name and all stage notes. The output is plain text of about 120 words with sections "Do", "Avoid" and "When to contact us", plus a disclaimer line. If Gemini fails, fall back to a per-treatment template so the demo never breaks.
- **"SMS":** no real SMS provider. A WhatsApp share link (`wa.me/?text=`) with the URL-encoded message stands in for it.
- **Seed:** 3 clinics (for example Islamabad, Lahore, Karachi) with prices and badges; demo doctor account(s) linked to clinic 1; a demo patient (UK) with one case at `treatment` that has events and one message.
- **Build order:** the whole team builds the first working version together (sign-up/login with roles → calculator → book → doctor advances → patient timeline). After that, the work splits: frontend polish (landing page, dashboards, shadcn) and backend (AI aftercare, RLS hardening, seed, deploy).

## Testing Decisions

- Time box is 2 hours, so testing is minimal and aimed at the one seam where bugs would wreck the demo: **the Quote module** (a pure function). A good test checks only behaviour through its public interface (inputs → sorted quotes with correct totals and savings), never internals. Cases: correct totals, sorted by savings, negative savings shown honestly, unknown country handled.
- The **Case lifecycle** transition rule (next stage only, no skipping or going back) gets one or two tests if time allows.
- Everything else is checked by a manual end-to-end demo run on the deployed URL before 11:40, following the demo script: patient sign-up → quote → book → doctor accept/advance → generate and send aftercare → patient sees timeline and inbox.
- There's no prior art; the repo is empty. Use Node's built-in test runner to avoid setup time.

## Out of Scope

- 3D Smile Visualizer (Three.js) — dropped for time.
- Real SMS (Twilio) and real email delivery.
- Live flight, hotel or currency APIs.
- Payments and subscription billing for clinics. The pitch covers it; the app doesn't.
- Several doctors per clinic, admin role, clinic approval workflow.
- Chat between patient and doctor, file and X-ray uploads, appointment calendar.
- Multi-language support.

## Further Notes

- **Founder answers (for the pitch):**
  - **Who:** dental clinics that want patients from abroad and other cities.
  - **Pain:** they lose those patients to price uncertainty and lack of trust, and do aftercare by hand.
  - **Why pay:** each extra implant patient is worth hundreds of dollars, far more than a monthly subscription.
  - **Better than today:** WhatsApp chats and Facebook pages show no total trip cost, no live treatment tracking and no automated aftercare.
- **Brief alignment:** logins ✔, data ✔, actions ✔, results ✔, AI where it helps (aftercare personalisation) ✔, deployed ✔. It isn't a chatbot, CRUD-only app or static page.
- **Demo script (~3 min):** problem in one line → patient quotes an implant from the UK and sees ~£2,000 saved → books → switch to the doctor → accept and advance with a note → generate aftercare → WhatsApp button opens → switch back to the patient → live timeline and inbox.
- **Risk:** Gemini rate limits or outage → template fallback (above). Supabase email confirmation → turn it off in Auth settings for the demo.
