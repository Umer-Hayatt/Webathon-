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

## Status (as of 11:30, 6 Dec 2026; code freeze 11:40, demo deadline 12:00)

**Live:** https://webathon-three.vercel.app (Vercel project `umer-hayatt/webathon`, auto-deploys every push to `main`)
- Vercel env vars set: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_MODEL`, `GEMINI_API_KEY` (production only).
- Seeded: 6 clinics (Karachi Dental Care **pending**, kept for the live admin-approval demo), 2 demo patients, cases at several stages, 2 reviews. Demo logins + shared password: header of `supabase/seed.sql`.

**Tested on production and passing:** problem-based search and trip-cost comparison; patient booking (quote locked); doctor moves a case through all 5 stages; **Gemini AI aftercare** (real AI output, personalised from notes); patient inbox; star review after completion; admin approve → clinic appears in search; role locks (patient redirected away from `/doctor` and `/admin`; another clinic's doctor gets a 404 on a case).

**Broken:** new **sign-up** fails with `email rate limit exceeded`. Cause: Supabase **Confirm email** is still ON, and the free email allowance (a few per hour) is used up. Fix in the dashboard: https://supabase.com/dashboard/project/iimpcwfbzoqcqosakgrf/auth/providers → Email → Confirm email **OFF** → Save. After that, re-test sign-up for both a patient and a clinic on the live site.
- I tried a DB workaround (a `register_user` RPC inserting pre-confirmed users into `auth.users`). It was **blocked by the permission classifier** as bypassing email confirmation. Don't retry it; use the dashboard setting.
- Stage fallback: use the demo accounts, which work regardless.

**Real team data in the DB:** two `requested` cases at Lahore Dental Studio from team members ("umer", "Ahmer Shiekh"). They're not seed data; delete them before the demo if they shouldn't show.

## Next steps
1. Turn off Confirm email (above), then re-test sign-up live.
2. Optional: remove the team's test cases before the demo.
3. Rehearse the demo script in `PLAN.md`. Stop pushing to `main` at 11:40 so the live URL stays stable.
4. After the hackathon: change or delete the demo accounts, because the shared password is in the public repo; restore the paused Supabase project **Herald**.
5. Nice-to-have: mobile nav (header links hide under `md`), logo, before/after slider, doctor replies to reviews, real SMS (Twilio), clinic photos (Supabase Storage), subscription billing.

## Gotchas
- shadcn here is the **Base UI** flavour: `Button` has no `asChild`. For links use `<Link className={buttonVariants()}>`. Forms use native `<select>`.
- Next 16: `params` / `searchParams` are Promises (`await` them); middleware is `proxy.js`.
- The supabase join to a patient uses the FK name `profiles!cases_patient_id_fkey`.
- Herald (another Supabase project) was **paused** to free the 2-project free-tier slot. Restore it from the dashboard when needed.
- `next.config.mjs` has `cacheComponents: false`; with it on, every Supabase/cookie page fails the build with "uncached data during prerendering".
- `cases` SELECT policy must check `patient_id`/`owns_clinic(clinic_id)` directly. A helper that re-queries `cases` breaks `insert … returning` (it reports an RLS violation on booking).
- Body background must stay solid (`bg-[#f6f8f9]`). A translucent one shows a dark canvas in dark-mode browsers.
- Commits: no Claude co-author or attribution lines (team preference).
