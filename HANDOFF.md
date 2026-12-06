# HANDOFF: Global Smile

_Last updated: 2026-12-06, hackathon day. Read this first if you're picking the project up._

## Goal
A dental-tourism SaaS for clinics (Air Webathon '26: "build something worth buying"). Patients compare clinics in Pakistan and abroad by **total trip cost**, book, follow a **live treatment timeline**, get **AI aftercare** (Gemini) and **rate** the clinic. Clinics register and are verified by an admin. Three roles: patient, doctor (clinic), admin.

## Stack
- Next.js 16 (App Router, **JavaScript**), Tailwind v4, shadcn/ui (base-nova / Base UI), run with **bun** (Node isn't installed on this PC; `bun` is)
- Supabase project **global-smile**, ref `iimpcwfbzoqcqosakgrf` (ap-south-1). Auth, Postgres and RLS
- Gemini via REST (`lib/ai.js`); falls back to a template if there's no key or the call errors
- Deploy target: Vercel (not deployed yet)

## Run locally
```
bun install
bun run dev        # http://localhost:3000
bun run build      # production check
```
Env: `.env.local` (gitignored). Template in `.env.example`. Needs `GEMINI_API_KEY` (free: https://aistudio.google.com/apikey).

## Map of the code
| Area | Where |
|---|---|
| Reference data (countries, treatments, conditions → treatment, home prices, hygiene badges) | `lib/data.js` |
| Quote engine (home cost vs. clinic + flight + hotel) | `lib/quote.js` |
| Stage names and labels | `lib/stages.js` |
| Auth helpers, `requireRole()` page guard | `lib/auth.js` |
| Session refresh + login redirect (Next 16 "proxy", formerly middleware) | `proxy.js` |
| All server actions (auth, clinic save, book, advance, AI, message, review, admin) | `app/actions.js` |
| Public: landing, search/compare, clinic profile | `app/page.js`, `app/clinics/**` |
| Patient dashboard, case timeline, inbox, review | `app/patient/**` |
| Clinic dashboard, profile and prices, case detail + AI composer | `app/doctor/**` |
| Admin verification | `app/admin/page.js` |
| DB schema + RLS + triggers + `advance_case` RPC | `supabase/schema.sql` |
| Demo data + demo logins | `supabase/seed.sql` |
| Original logic prototype (throwaway) | `prototypes/quote-and-case.PROTOTYPE.html` |

## Key rules (enforced in the DB)
- Sign-up creates `profiles` via trigger; the role comes from sign-up metadata (patient or doctor only). Admin is set via SQL.
- New clinics are always `pending`; only an admin changes status. Patients only see `approved` clinics.
- Cases are inserted by patients (stage forced to `requested`, quote snapshot stored). Stages only change through `advance_case()`, one step forward, by the owning clinic. `requested` can be declined.
- Reviews: one per case, only by that patient, only when the case is `completed`. `clinic_stats` view gives the average rating.

## Done
Everything in the "Map" table works and `bun run build` passes. Seeded: 6 clinics (1 pending), 2 patients, cases at several stages, 2 reviews.

## Not done / next steps
1. Put the Gemini key in `.env.local` and the Vercel env.
2. Supabase dashboard → Authentication → Sign In / Providers → Email → turn **off** "Confirm email" (otherwise live sign-ups need email confirmation, and the free SMTP is rate-limited).
3. Deploy: vercel.com → Import `Umer-Hayatt/Webathon-` → add env vars `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
4. UI polish (friend): mobile nav (header links hide under `md`), logo, before/after slider.
5. Nice-to-have: doctor reply to reviews, real SMS (Twilio), clinic photos (Supabase Storage), subscription billing.

## Gotchas
- shadcn here is the **Base UI** flavour: `Button` has no `asChild`. For links use `<Link className={buttonVariants()}>`. Forms use native `<select>`.
- Next 16: `params` / `searchParams` are Promises (`await` them); middleware is `proxy.js`.
- The supabase join to a patient uses the FK name `profiles!cases_patient_id_fkey`.
- Herald (another Supabase project) was **paused** to free the 2-project free-tier slot. Restore it from the dashboard when needed.
